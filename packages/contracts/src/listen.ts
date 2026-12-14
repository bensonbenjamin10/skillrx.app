import { z } from 'zod';
import { ContentId, Slug } from './content-blocks';
import { OptionKey } from './content-document';
import { SegmentId } from './curriculum';
import { route } from './route';

/**
 * Listen mode (R1-25; server plan v2, project files `skillrx/design/reviews/listen/server-plan.md`). A published note is
 * read aloud section by section from audio recorded at publish; the reading line follows the sentence being said. The
 * script (what is said, sentence by sentence) is built on the server only, by content's pure builder: the app never
 * builds one, it gets the result in the manifest below.
 *
 * P1 (this file's first use): the script's items and the admin's read of a note's script. The manifest is declared now so
 * the recorder (P2a) and the app build against one shape; no doctor route serves it yet.
 */

/** A range of characters (UTF-16 units) in a part's stored text, spans joined: the same count as an `RxAnchor` range. */
const CharRange = z.tuple([z.number().int().nonnegative(), z.number().int().positive()]).refine((r) => r[0] < r[1], 'a range runs forward');
/** Milliseconds from the start of a file: [start, end]. */
const MsSpan = z.tuple([z.number().int().nonnegative(), z.number().int().nonnegative()]).refine((s) => s[0] <= s[1], 'a span ends at or after it starts');
const Ms = z.number().int().nonnegative();
/** The number a doctor may say → the option's letter on screen, in screen order ("2" → "B"). One schema everywhere. */
export const ListenKeys = z.record(z.string().regex(/^[1-9]$/), OptionKey);
/**
 * A case's reveal ("what happened next"), which the reader hides until the doctor asks for it, so Listen must not say
 * it before the doctor has had their turn (PR 186 review M1). `reveals`: the step asks this question first; the app
 * holds the sentence until that check is answered or skipped, and with the screen off (the check waits) skips it.
 * `reveal`: a step with no question; a line ("Think about it, then listen on.") comes just before it. At most one.
 */
const RevealMark = { reveals: ContentId.optional(), reveal: z.literal(true).optional() };
const oneRevealMark = (x: { reveals?: string; reveal?: true }, ctx: z.RefinementCtx) => {
  if (x.reveals !== undefined && x.reveal) ctx.addIssue({ code: 'custom', path: ['reveal'], message: 'a reveal waits for its question (`reveals`) or for nothing (`reveal`), not both' });
};

/**
 * One item of a section's script, in the order it is heard.
 * - `sentence`: words of the note. `range` only when the spoken item is a verbatim sentence of one part's (or cell's)
 *   stored text, so that `{ block, part, cell, range }` is a valid `RxAnchor` cutting back to exactly `text`. A composed
 *   item (a table row with its headers, an algorithm branch, "Mnemonic: …", "Label 1: …", "Section 2. …") has no range
 *   and is anchored at its part, or at the block when it has none: the app tints the whole part.
 * - `line`: words we wrote, not in the note ("Pearl.", "The picture is in your note.").
 * - `check`: an in-note question (or a case step's) is asked here. `keys`: the number a doctor may say → the option's
 *   letter on screen, in screen order ("2" → "B").
 * - A case step's reveal sentence carries `reveals: <questionId>` or `reveal: true` (see `RevealMark`).
 * - `media`: a video or an active lesson is here; the app acts on it (plays its sound, or adds it to Watch later).
 *   `playable`: its sound stands alone and its host can play sound alone.
 * Ids: a sentence is `<block>[#<part>][@<cell>]:<n>`, a line `<block>:L<n>`; both stay the same while the block's text does.
 * `spoken` is what the voice is given: the text after the pronunciation lexicon ("Rx" → "Rex").
 */
export const ListenItem = z
  .discriminatedUnion('kind', [
    z.object({
      kind: z.literal('sentence'),
      id: z.string().min(1),
      block: ContentId,
      part: ContentId.optional(),
      cell: z.number().int().nonnegative().optional(),
      range: CharRange.optional(),
      /** The words as the note writes them (before the lexicon), for people checking the script. */
      text: z.string().min(1),
      spoken: z.string().min(1),
      ...RevealMark,
    }),
    z.object({ kind: z.literal('line'), id: z.string().min(1), block: ContentId, spoken: z.string().min(1) }),
    z.object({ kind: z.literal('check'), block: ContentId, questionId: ContentId, keys: ListenKeys }),
    z.object({ kind: z.literal('media'), block: ContentId, media: z.enum(['video', 'lesson']), durationSec: z.number().int().positive(), playable: z.boolean() }),
  ])
  .superRefine((i, ctx) => {
    if (i.kind === 'sentence') oneRevealMark(i, ctx);
  });
export type ListenItem = z.infer<typeof ListenItem>;

/** A named piece of a small recorded file (a question's stem, "confirm.B", "wrong.C"; a fixed phrase). */
export const ListenSegment = z.object({ name: z.string().min(1), spoken: z.string().min(1) });
export type ListenSegment = z.infer<typeof ListenSegment>;

/** Hex sha256: what a recording is keyed by (content-addressed, so an unchanged section keeps its audio across a republish). */
const Hash = z.string().regex(/^[0-9a-f]{64}$/);

/**
 * Admin: what Listen will say for a live note, for one depth (the connector's `listen_script`). Read only; built from the
 * live version on every read, nothing stored, no voice called. `depth`: the depth shown (null: a doctor of a segment the
 * note does not serve, who hears every block). Each section shows the variant for that depth; `depths` lists every depth
 * that hears the same recording, and `variants` how many different recordings the section needs.
 */
export const ListenScriptQuery = z.strictObject({ segment: SegmentId.optional() });
export type ListenScriptQuery = z.infer<typeof ListenScriptQuery>;
export const ListenScriptParams = z.strictObject({ slug: Slug });

export const ListenScriptSection = z.object({
  /** The level-1 heading's block id; '' for the note's opening (contracts `sectionAt`). */
  id: z.string(),
  title: z.string(),
  hash: Hash,
  depths: z.array(SegmentId.nullable()),
  variants: z.number().int().positive(),
  /** Characters the voice is given for this variant. */
  chars: z.number().int().nonnegative(),
  items: z.array(ListenItem),
});
export type ListenScriptSection = z.infer<typeof ListenScriptSection>;

export const ListenScriptQuestion = z.object({ id: ContentId, hash: Hash, keys: ListenKeys, segments: z.array(ListenSegment) });
export type ListenScriptQuestion = z.infer<typeof ListenScriptQuestion>;

export const ListenScriptResponse = z.object({
  slug: Slug,
  title: z.string(),
  version: z.number().int().positive(),
  /** Raising it rebuilds every note's script. */
  rulesVersion: z.number().int().positive(),
  /** Part of every recording hash: raising it re-records everything (a deliberate act). */
  recordingVersion: z.number().int().positive(),
  lexiconHash: Hash,
  depth: SegmentId.nullable(),
  served: z.array(SegmentId),
  sections: z.array(ListenScriptSection),
  questions: z.array(ListenScriptQuestion),
  phrases: z.object({ hash: Hash, segments: z.array(ListenSegment) }),
  /** Characters the voice is given for the whole note: every distinct section variant, question and the phrases. */
  chars: z.number().int().nonnegative(),
  /** Where the note itself writes "Rx", which Listen always says "Rex" (canon 07): the item ids, for a check before recording. */
  rxSaid: z.array(z.string()),
});
export type ListenScriptResponse = z.infer<typeof ListenScriptResponse>;

/** The two voices: Standard (a recorded synthetic voice) and the teacher's own (a consented clone, per note). */
export const ListenVoice = z.enum(['standard', 'teacher']);
export type ListenVoice = z.infer<typeof ListenVoice>;

const perVoice = <T extends z.ZodType>(t: T) => z.object({ standard: t.optional(), teacher: t.optional() });

/** A recorded file: its path (pass-guarded, content-addressed, stable until the note's version changes) and size. */
export const ListenFile = z.object({ path: z.string().min(1), bytes: z.number().int().positive() });
/** A small file with named segments the app seeks to (a question's stem, `confirm.B`, `wrong.C`; the fixed phrases). */
export const ListenClip = ListenFile.extend({ segments: z.record(z.string(), MsSpan) });

/**
 * `ready`: every section of the doctor's variant is recorded. `partial`: the phrases and at least one section are, so it
 * plays what is ready and says "This part isn't recorded yet." for the rest. `recording`: nothing playable yet. `none`:
 * no teacher's voice for this note. `unavailable`: the voice is not bound on this server. The menu says "Not recorded
 * for this note yet" for `recording` and `none` alike.
 */
export const ListenManifestVoice = z.discriminatedUnion('voice', [
  z.object({ voice: z.literal('standard'), state: z.enum(['ready', 'partial', 'recording', 'unavailable']), ready: z.number().int().nonnegative(), total: z.number().int().nonnegative() }),
  z.object({
    voice: z.literal('teacher'),
    name: z.string().min(1).optional(),
    state: z.enum(['ready', 'partial', 'recording', 'none', 'unavailable']),
    ready: z.number().int().nonnegative(),
    total: z.number().int().nonnegative(),
  }),
]);

/**
 * A sentence's place in the note and its time in each voice's section file. `line`: words we wrote (no range).
 * `reveals` / `reveal`: a case's reveal, held as `RevealMark` says (never on a line).
 */
export const ListenManifestSentence = z
  .object({
    id: z.string().min(1),
    block: ContentId,
    part: ContentId.optional(),
    cell: z.number().int().nonnegative().optional(),
    range: CharRange.optional(),
    line: z.literal(true).optional(),
    ...RevealMark,
    at: perVoice(MsSpan),
  })
  .superRefine((x, ctx) => {
    oneRevealMark(x, ctx);
    if (x.line && (x.reveals !== undefined || x.reveal)) ctx.addIssue({ code: 'custom', path: ['line'], message: 'a reveal is the note’s words, not a line' });
  });

/**
 * Where the app pauses (screen on) to run a check or act on a media block: `at` is the time in the section file.
 * With the screen off a check waits and a video or lesson is added to Watch later. A check's `clip` is present only when
 * its question file is recorded in that voice; without it the app shows the check on screen.
 */
export const ListenCue = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('check'), block: ContentId, questionId: ContentId, keys: ListenKeys, at: perVoice(Ms), clip: perVoice(ListenClip).optional() }),
  z.object({ kind: z.literal('media'), block: ContentId, media: z.enum(['video', 'lesson']), durationSec: z.number().int().positive(), playable: z.boolean(), at: perVoice(Ms) }),
]);

export const ListenManifestSection = z
  .object({
    id: z.string(),
    title: z.string(),
    /** Per voice: this section's file is recorded. A section not ready in a voice has no `audio` or `at` in it. */
    ready: perVoice(z.boolean()),
    durationMs: perVoice(Ms),
    audio: perVoice(ListenFile),
    sentences: z.array(ListenManifestSentence),
    cues: z.array(ListenCue),
  })
  .superRefine((s, ctx) => {
    for (const v of ListenVoice.options) {
      if (s.ready[v]) continue;
      const timed = s.audio[v] !== undefined || s.durationMs[v] !== undefined || s.sentences.some((x) => x.at[v]) || s.cues.some((c) => c.at[v] !== undefined);
      if (timed) ctx.addIssue({ code: 'custom', path: ['ready', v], message: `a section not ready in the ${v} voice has no audio or times in it` });
    }
  });

/**
 * `GET /v1/topics/:slug/listen` (P2a): the doctor's depth variant of a live note, its voices and their files. The
 * offline listen pack is this manifest plus its files.
 */
export const ListenManifest = z.object({
  slug: Slug,
  version: z.number().int().positive(),
  /** The script's own version: topic version, rules version, lexicon. */
  scriptVersion: z.string().min(1),
  voices: z.array(ListenManifestVoice),
  /** The teacher's voice when it is ready ("Reading in your teacher's voice."), else Standard. */
  default: ListenVoice,
  phrases: perVoice(ListenClip),
  sections: z.array(ListenManifestSection),
});
export type ListenManifest = z.infer<typeof ListenManifest>;

export const listenRoutes = {
  /** Admin: what Listen will say for a live note (connector `listen_script`). 404 when the note is not live. */
  script: route({ method: 'GET', path: '/v1/admin/content/topics/:slug/listen-script', params: ListenScriptParams, query: ListenScriptQuery, response: ListenScriptResponse, admin: true }),
} as const;
