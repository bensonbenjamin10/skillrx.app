import type { Block, ListenItem, OptionKey, Span } from '@skillrx/contracts';
import { type CompiledLexicon, speak } from './listen-lexicon';
import { LISTEN_SENTENCE_MAX, listenRanges, splitLong } from './listen-sentences';

/**
 * What each block says in Listen mode (R1-25, plan §1.4 as changed by v2 M1, L1, L2 and L10; ADR-0008 §7). Pure.
 *
 * Never read: page refs, credits, sources, URLs, a lesson's `reason`, a slot's `teaches`, minutes, concept slugs (a
 * span's text is read as plain text). A media slot never reaches a published note and says nothing.
 *
 * Only a verbatim sentence of a part's stored text carries a `range` (it is a valid `RxAnchor`, cut back by the reader's
 * own `selectedLine`); our compositions (a table row with its headers, an algorithm branch, "Mnemonic: …") are anchored
 * at the part with no range, or at the block.
 */

/** Rows of a table read aloud; the rest are left to the note. */
export const LISTEN_TABLE_ROWS_MAX = 12;

/** The hosts whose video sound can be played alone (with the screen off). YouTube's cannot. */
const SOUND_ALONE_HOSTS: ReadonlySet<string> = new Set(['cloudflare-stream', 'vimeo']);

export interface BlockContext {
  lex: CompiledLexicon;
  /** A level-1 heading's number in the note (1, 2, …), as the reader numbers sections. */
  sectionNumber: number;
  /** The section's title (its level-1 heading without the number), or the note's title for the opening. */
  sectionTitle?: string;
  /** The note's questions' options, in screen order, by question id. */
  options: ReadonlyMap<string, ReadonlyArray<{ key: OptionKey }>>;
  /** The host of a pinned video, by its manifest sha256 (`cloudflare-stream`, `vimeo`, `youtube`); unknown: not playable. */
  videoHost: (sha256: string) => string | undefined;
}

const join = (s: readonly Span[]): string => s.map((x) => x.text).join('');
/** Ends a spoken item with a stop when it has none, so the voice pauses. */
export function stop(s: string): string {
  const t = s.trim().replace(/[;,]+$/, '');
  return /[.!?:…]["'”’)\]]*$/.test(t) ? t : `${t}.`;
}
const hasWords = (s: string) => /[\p{L}\p{N}]/u.test(s);
/** The text without a trailing full stop, to sit inside a composed line ("B, colonoscopy?"). */
export const bare = (s: string): string => s.trim().replace(/[.;:]+$/, '');

/** "1 minute 8 seconds", "45 seconds", "2 minutes". */
export function spokenLength(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  const unit = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
  return [m ? unit(m, 'minute') : '', s || !m ? unit(s, 'second') : ''].filter(Boolean).join(' ');
}

/** The numbers a doctor may say for a question's options, in screen order: "1" → "A". */
export const optionKeys = (options: ReadonlyArray<{ key: OptionKey }>): Record<string, OptionKey> =>
  Object.fromEntries(options.map((o, i) => [String(i + 1), o.key]));

interface At {
  part?: string;
  cell?: number;
}

/** A case reveal's mark (review M1): held until its question is answered, or after a pause line. */
type Mark = { reveals: string } | { reveal: true } | Record<string, never>;

/** Said just before a case reveal whose step asks no question, so the doctor has a moment before the answer. */
export const LISTEN_REVEAL_CUE = 'Think about it, then listen on.';

/** A section headed "India vs the textbook" has already said what each India block's line would say. */
const INDIA_HEADING = /\bindia\s+(?:vs\.?|versus)\s+the\s+textbook\b/i;

/** Collects one block's items, numbering its sentences per anchor and its lines per block. */
class Say {
  readonly items: ListenItem[] = [];
  private readonly counts = new Map<string, number>();
  private lines = 0;
  constructor(
    private readonly block: string,
    private readonly lex: CompiledLexicon,
  ) {}

  private id(at: At): string {
    const key = `${this.block}${at.part !== undefined ? `#${at.part}` : ''}${at.cell !== undefined ? `@${at.cell}` : ''}`;
    const n = (this.counts.get(key) ?? 0) + 1;
    this.counts.set(key, n);
    return `${key}:${n}`;
  }

  private sentence(at: At, text: string, range: [number, number] | null, prefix = '', mark: Mark = {}) {
    const spoken = stop(speak(`${prefix}${text}`, this.lex));
    if (!hasWords(text)) return;
    this.items.push({
      kind: 'sentence',
      id: this.id(at),
      block: this.block,
      ...(at.part !== undefined ? { part: at.part } : {}),
      ...(at.cell !== undefined ? { cell: at.cell } : {}),
      ...(range ? { range } : {}),
      text,
      spoken,
      ...mark,
    });
  }

  /**
   * The note's words, sentence by sentence. `anchored`: `text` is the part's whole stored text, so each sentence gets
   * its range; otherwise (words the reader's anchor cannot cut, such as a case's later step) the part alone.
   */
  /** A piece's length as the voice gets it: after the lexicon. */
  private readonly size = (t: string, from: number, to: number) => speak(t.slice(from, to), this.lex).length;

  words(text: string, at: At, anchored: boolean, prefix = '', mark: Mark = {}) {
    listenRanges(text, LISTEN_SENTENCE_MAX, this.size).forEach(([from, to], i) => this.sentence(at, text.slice(from, to), anchored ? [from, to] : null, i === 0 ? prefix : '', mark));
  }

  /** A sentence we composed from the note's words: no range; split at its clauses when long. */
  composed(text: string, at: At = {}) {
    const t = stop(text);
    splitLong(t, [0, t.length], LISTEN_SENTENCE_MAX, this.size).forEach(([from, to]) => this.sentence(at, t.slice(from, to), null));
  }

  line(text: string) {
    this.lines += 1;
    this.items.push({ kind: 'line', id: `${this.block}:L${this.lines}`, block: this.block, spoken: stop(speak(text, this.lex)) });
  }

  check(questionId: string, ctx: BlockContext) {
    const options = ctx.options.get(questionId);
    if (options) this.items.push({ kind: 'check', block: this.block, questionId, keys: optionKeys(options) });
  }

  media(media: 'video' | 'lesson', durationSec: number, playable: boolean) {
    this.items.push({ kind: 'media', block: this.block, media, durationSec, playable });
  }
}

/** A table row as one composed sentence: with row headers "Row: Column 2, cell; Column 3, cell", else "Column: cell; …". */
function rowSentence(columns: readonly string[], cells: readonly string[], rowHeaders: boolean): string {
  const said = cells.map((c, i) => ({ head: bare(columns[i] ?? ''), cell: bare(c) })).filter((x) => hasWords(x.cell));
  if (rowHeaders && hasWords(bare(cells[0] ?? ''))) {
    const [first, ...rest] = said;
    return rest.length ? `${first!.cell}: ${rest.map((x) => (x.head ? `${x.head}, ${x.cell}` : x.cell)).join('; ')}` : first!.cell;
  }
  return said.map((x) => (x.head ? `${x.head}: ${x.cell}` : x.cell)).join('; ');
}

/** The items one block says, in order. */
export function blockItems(b: Block, ctx: BlockContext): ListenItem[] {
  const say = new Say(b.id, ctx.lex);
  switch (b.type) {
    case 'heading':
      if (b.level === 1) say.composed(`Section ${ctx.sectionNumber}. ${b.text.replace(/^\d+\s*·\s*/, '')}`);
      else say.words(b.text, {}, true);
      break;
    case 'text':
      say.words(join(b.content), {}, true);
      break;
    case 'pearl':
      say.line('Pearl.');
      say.words(join(b.content), {}, true);
      break;
    case 'trap':
      // A title that already says it ("Where people go wrong: the single Widal") stands in for the line.
      if (!/^where people go wrong\b/i.test(b.title ?? '')) say.line('Where people go wrong.');
      if (b.title) say.composed(b.title);
      say.words(join(b.content), {}, true);
      break;
    case 'india':
      if (!INDIA_HEADING.test(ctx.sectionTitle ?? '')) say.line('India versus the textbook.');
      say.words(join(b.content), {}, true);
      break;
    case 'mnemonic':
      say.composed(`Mnemonic: ${b.mnemonic}`);
      say.words(join(b.expansion), {}, true);
      break;
    case 'list':
      b.items.forEach((it, i) => say.words(join(it.text), { part: it.id }, true, b.style === 'number' ? `${i + 1}. ` : ''));
      break;
    case 'summary':
      say.line('In short.');
      for (const p of b.points) say.words(join(p.text), { part: p.id }, true);
      break;
    case 'table': {
      if (b.caption) say.composed(`Table: ${b.caption}`);
      else say.line('A table.');
      const rows = b.rows.slice(0, LISTEN_TABLE_ROWS_MAX);
      for (const r of rows) say.composed(rowSentence(b.columns, r.cells.map(join), b.rowHeaders === true), { part: r.id });
      const more = b.rows.length - rows.length;
      if (more > 0) say.line(`And ${more} more row${more === 1 ? '' : 's'}. The table is in your note.`);
      break;
    }
    case 'case':
      if (b.title) say.composed(b.title);
      say.words(join(b.presentation), {}, true);
      b.steps.forEach((s, i) => {
        // Only the first step's prompt is a text the reader's anchor can cut (as Ask Rx and highlights read a case).
        say.words(join(s.prompt), { part: s.id }, i === 0);
        // The reader hides a reveal until the doctor asks (CaseView); Listen holds it the same way (review M1): after its
        // question's check, marked so the app waits for the answer, or after a pause line when the step asks nothing.
        const reveal = join(s.reveal);
        const asked = s.questionId !== undefined && ctx.options.has(s.questionId);
        if (asked) say.check(s.questionId!, ctx);
        else if (hasWords(reveal)) say.line(LISTEN_REVEAL_CUE);
        say.words(reveal, { part: s.id }, false, '', asked ? { reveals: s.questionId! } : { reveal: true });
      });
      break;
    case 'question':
      say.check(b.questionId, ctx);
      break;
    case 'algorithm': {
      if (b.title) say.composed(b.title);
      const first = b.nodes[0]!;
      say.words(first.text, { part: first.id }, true);
      const byId = new Map(b.nodes.map((n) => [n.id, n]));
      for (const br of first.branches) {
        const then = br.outcome ?? (br.to ? byId.get(br.to)?.text : undefined) ?? '';
        say.composed(`If ${bare(br.label)}: ${bare(then)}`, { part: first.id });
      }
      // One level is read; a tree deeper than that is left to the note.
      if (first.branches.some((br) => br.to !== undefined)) say.line('The full path is in your note.');
      break;
    }
    case 'image':
      say.composed(b.listen ?? (b.caption ? join(b.caption) : b.alt));
      say.line('The picture is in your note.');
      break;
    case 'labelled-image':
      say.composed(b.listen ?? b.title ?? (b.caption ? join(b.caption) : b.alt));
      say.line(`It has ${b.labels.length} label${b.labels.length === 1 ? '' : 's'}.`);
      b.labels.forEach((l, i) => say.composed(`Label ${i + 1}: ${l.text}`, { part: l.id }));
      break;
    case 'video': {
      // E7's copy (v2 L10): the length in the section script, the title only through the `listen` line.
      say.line(`Video, ${spokenLength(b.durationSec)}.`);
      if (b.listen) say.composed(b.listen);
      const host = ctx.videoHost(b.video.sha256);
      say.media('video', b.durationSec, b.audioStandsAlone === true && host !== undefined && SOUND_ALONE_HOSTS.has(host));
      break;
    }
    case 'active-lesson':
      say.line(`There's a short lesson here: ${bare(b.title)}.`);
      say.media('lesson', b.minutes * 60, false);
      break;
    case 'media-slot':
      break;
  }
  return say.items;
}
