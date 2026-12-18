import type { ListenItem, ListenSegment, OptionKey, Span, TopicDocument } from '@skillrx/contracts';
import { visibleAt } from './grounding-places';
import { bare, blockItems, optionKeys, stop } from './listen-blocks';
import { type CompiledLexicon, LISTEN_LEXICON, speak } from './listen-lexicon';
import { sentenceRanges } from './listen-sentences';

/**
 * Listen mode's script (R1-25 P1; server plan §1 as changed by v2): for each section of a published note, per depth,
 * exactly what the voice says, item by item, and the hash its recording is keyed by. Pure; the hash function is given
 * (the service passes sha256), so the domain imports nothing outward. One builder: the app never builds a script.
 */

/** The script's rules. Raising it rebuilds every note's script (its version is part of the script version). */
export const LISTEN_RULES_VERSION = 1;
/** Part of every recording hash. Raising it re-records every note in every voice: a deliberate act, gated by the budget. */
export const LISTEN_RECORDING_VERSION = 1;

/**
 * The fixed lines, recorded once per voice in one phrases file (plan §1.6, v2 H3 and L10). Copy goes through the UX copy
 * pass with the boards; the list is data here. The video play prompt is not here: it carries each video's length, so
 * it is a line in the section's script.
 */
export const LISTEN_PHRASES = {
  right: 'Right.',
  yes: 'Yes.',
  // v2 L1: a doctor may say the letter, the number or "option two"; the letter is what the screen shows.
  sayLetter: 'Say the letter, or tap.',
  notCaught: "I didn't catch that.",
  watchLater: 'Added to Watch later.',
  fiveLeft: 'Five minutes of free listening left.',
  limit: "That's your free listening for today.",
  teacher: "Reading in your teacher's voice.",
  notRecorded: "This part isn't recorded yet.",
  noteEnd: "That's the end of this note.",
} as const;

/** The depths a note is heard at: null (every block, a doctor of a segment the note does not serve) and each it serves. */
export type Depth = string | null;

export interface ListenVariant {
  /** Every depth that hears exactly these items (one recording). */
  depths: Depth[];
  hash: string;
  /** Characters the voice is given. */
  chars: number;
  items: ListenItem[];
}

export interface ListenSection {
  /** The level-1 heading's block id; '' for the note's opening. */
  id: string;
  title: string;
  variants: ListenVariant[];
}

export interface ListenQuestionScript {
  id: string;
  keys: Record<string, OptionKey>;
  /** `stem`, then `confirm.<key>` per option, then `wrong.<key>` per wrong option. */
  segments: ListenSegment[];
  hash: string;
}

export interface ListenScript {
  rulesVersion: number;
  recordingVersion: number;
  sections: ListenSection[];
  questions: ListenQuestionScript[];
  phrases: { hash: string; segments: ListenSegment[] };
  /** Characters the voice is given for the note: each distinct section variant once, every question, the phrases. */
  chars: number;
}

export interface ScriptOptions {
  /** sha256 (hex) of a string. */
  hash: (s: string) => string;
  lex?: CompiledLexicon;
  /** The host of a pinned video by its manifest sha256; unknown: its sound is not played alone. */
  videoHost?: (sha256: string) => string | undefined;
}

const join = (s: readonly Span[]): string => s.map((x) => x.text).join('');
const recorded = (i: ListenItem): i is Extract<ListenItem, { kind: 'sentence' | 'line' }> => i.kind === 'sentence' || i.kind === 'line';
const spokenChars = (items: readonly ListenItem[]) => items.reduce((n, i) => n + (recorded(i) ? i.spoken.length : 0), 0);
const segChars = (segs: readonly ListenSegment[]) => segs.reduce((n, s) => n + s.spoken.length, 0);

/**
 * What a section's recording is keyed by: the recorded items (kind, id and spoken text, after the lexicon) and the
 * recording version. Checks and media are not recorded, so they do not count; nor does the lexicon as a whole, so an
 * edit to it re-records only the sections whose spoken text it changes (v2 H3).
 */
export const sectionHashInput = (items: readonly ListenItem[]): string =>
  JSON.stringify(['section', LISTEN_RECORDING_VERSION, items.filter(recorded).map((i) => [i.kind, i.id, i.spoken])]);
const segmentsHashInput = (kind: string, segs: readonly ListenSegment[]): string => JSON.stringify([kind, LISTEN_RECORDING_VERSION, segs.map((s) => [s.name, s.spoken])]);

/** The first sentence of a text (an explanation's first line). */
const firstSentence = (text: string): string => {
  const r = sentenceRanges(text)[0];
  return r ? text.slice(r[0], r[1]) : text.trim();
};

/**
 * A question's small file (plan §1.5 with v2 L1): the stem and its options by the letters on screen; "B, colonoscopy?"
 * to confirm a spoken pick; and, for each wrong pick, the answer and the first line of why that pick felt right.
 */
export function questionSegments(q: TopicDocument['questions'][number], lex: CompiledLexicon): ListenSegment[] {
  const said = (rt: readonly Span[]) => bare(speak(join(rt), lex));
  const right = q.options.find((o) => o.key === q.correct)!;
  const options = q.options.map((o) => `Option ${o.key}, ${said(o.text)}.`).join(' ');
  return [
    { name: 'stem', spoken: `${stop(speak(join(q.stem), lex))} ${options}` },
    ...q.options.map((o) => ({ name: `confirm.${o.key}`, spoken: `${o.key}, ${said(o.text)}?` })),
    ...q.options
      .filter((o) => o.key !== q.correct)
      .map((o) => {
        const why = q.explanation.whyYourPickFeltRight[o.key] ?? q.explanation.whyRight;
        return { name: `wrong.${o.key}`, spoken: `The answer is ${right.key}, ${said(right.text)}. ${stop(speak(firstSentence(join(why)), lex))}` };
      }),
  ];
}

/** The note's blocks by section, in order: the opening (if it has blocks), then each level-1 heading and what follows it. */
function sectionsOf(doc: TopicDocument): Array<{ id: string; title: string; number: number; blocks: TopicDocument['blocks'] }> {
  const out: Array<{ id: string; title: string; number: number; blocks: TopicDocument['blocks'] }> = [];
  let cur = { id: '', title: doc.topic.title, number: 0, blocks: [] as TopicDocument['blocks'] };
  for (const b of doc.blocks) {
    if (b.type === 'heading' && b.level === 1) {
      if (cur.blocks.length) out.push(cur);
      cur = { id: b.id, title: b.text.replace(/^\d+\s*·\s*/, '').trim(), number: cur.number + 1, blocks: [] };
    }
    cur.blocks.push(b);
  }
  if (cur.blocks.length) out.push(cur);
  return out;
}

/** Builds the whole script of a note: every section at every depth it is heard at, its questions and the phrases. */
export function buildListenScript(doc: TopicDocument, opts: ScriptOptions): ListenScript {
  const lex = opts.lex ?? LISTEN_LEXICON;
  const options = new Map(doc.questions.map((q) => [q.id, q.options] as const));
  const depths: Depth[] = [null, ...doc.topic.segments.map((s) => s.segment)];
  const sections: ListenSection[] = sectionsOf(doc).map((s) => {
    const ctx = { lex, sectionNumber: s.number, sectionTitle: s.title, options, videoHost: opts.videoHost ?? (() => undefined) };
    const said = s.blocks.map((b) => ({ b, items: blockItems(b, ctx) }));
    const variants: ListenVariant[] = [];
    for (const depth of depths) {
      const items = said.filter((x) => visibleAt(x.b, depth)).flatMap((x) => x.items);
      const hash = opts.hash(sectionHashInput(items));
      const same = variants.find((v) => v.hash === hash);
      if (same) same.depths.push(depth);
      else variants.push({ depths: [depth], hash, chars: spokenChars(items), items });
    }
    return { id: s.id, title: s.title, variants };
  });

  const asked = [...new Set(sections.flatMap((s) => s.variants.flatMap((v) => v.items.flatMap((i) => (i.kind === 'check' ? [i.questionId] : [])))))];
  const questions = asked.flatMap((id) => {
    const q = doc.questions.find((x) => x.id === id);
    if (!q) return [];
    const segments = questionSegments(q, lex);
    return [{ id, keys: optionKeys(q.options), segments, hash: opts.hash(segmentsHashInput('question', segments)) }];
  });

  const phraseSegments = Object.entries(LISTEN_PHRASES).map(([name, text]) => ({ name, spoken: stop(speak(text, lex)) }));
  const phrases = { hash: opts.hash(segmentsHashInput('phrases', phraseSegments)), segments: phraseSegments };

  const variantChars = new Map(sections.flatMap((s) => s.variants.map((v) => [v.hash, v.chars] as const)));
  const chars = [...variantChars.values()].reduce((a, b) => a + b, 0) + questions.reduce((n, q) => n + segChars(q.segments), 0) + segChars(phraseSegments);
  return { rulesVersion: LISTEN_RULES_VERSION, recordingVersion: LISTEN_RECORDING_VERSION, sections, questions, phrases, chars };
}

/** The variant of a section a doctor at `depth` hears (see `depthIn`). */
export const variantAt = (s: ListenSection, depth: Depth): ListenVariant => s.variants.find((v) => v.depths.includes(depth)) ?? s.variants[0]!;

/** "Rx" as a whole word in any case ("Rx", "RX", "rx"): the lexicon says each "Rex"; a person checks each place. */
const RX = /(?<![\p{L}\p{N}])rx(?![\p{L}\p{N}])/iu;
/** The note's words that a line of ours says: an active lesson's title ("There's a short lesson here: <title>."). */
const titleOf = (b: TopicDocument['blocks'][number] | undefined): string => (b?.type === 'active-lesson' ? b.title : '');
/**
 * Where the note itself writes "Rx" in any case (always said "Rex"): sentence ids, a line's id when it says a block's
 * title, and `question:<id>` for a question's words.
 */
export function rxSaid(doc: TopicDocument, script: ListenScript): string[] {
  const ids = new Set<string>();
  const blocks = new Map(doc.blocks.map((b) => [b.id, b] as const));
  for (const s of script.sections)
    for (const v of s.variants)
      for (const i of v.items) {
        if (i.kind === 'sentence' && RX.test(i.text)) ids.add(i.id);
        if (i.kind === 'line' && RX.test(titleOf(blocks.get(i.block)))) ids.add(i.id);
      }
  for (const q of script.questions) {
    const src = doc.questions.find((x) => x.id === q.id);
    const words = src ? [join(src.stem), ...src.options.map((o) => join(o.text)), ...Object.values(src.explanation.whyYourPickFeltRight).map((w) => join(w ?? [])), join(src.explanation.whyRight)] : [];
    if (words.some((w) => RX.test(w))) ids.add(`question:${q.id}`);
  }
  return [...ids];
}
