import { type Block, sectionsOf, type TopicDocument } from '@skillrx/contracts';

/**
 * What decides where a doctor's ink lands on a block (R1-24, Pen plan v2.1, review H7), as one fingerprint: ink written
 * on a block whose print has changed is shown dimmed beside it ("Keep here" / "Delete"). Only what the reader draws,
 * and so what can move a drawing, counts (an ALLOW-list, so a field added later moves no print until it is named here):
 * - text-like blocks: the drawn words with bold and italic, in order (parts, cells, items, steps, nodes, branches), a
 *   heading's level, a list's style, a table's columns, caption and row headers; a case step's or question block's
 *   question words (stem, option letters and words); an India box's sources (drawn after its words); whether a span
 *   carries a play link (drawn as a chip; not its range);
 * - pictures (`box` ink): the stored file's hash and size, and a labelled picture's label ids and places;
 * - a video (`px` ink, drawn over the poster and the lines under it): its media pin, title, length, chapters and the
 *   source's origin, author and credit (the meta and credit lines);
 * - a lesson: its card at rest (title, minutes, intro) and its words as text (the fallback); the steps open in their
 *   own runner.
 * Never a page, the depths that see it, a concept, go or play link, an id, alt text, a picture's caption or source, a
 * listen line, a default switch, or anything the reader never shows (a heading's minutes, a lesson's reason).
 * A false or absent switch are the same. Every key of every block schema is named in `INK_DRAWN` or `INK_NOT_DRAWN`:
 * a test fails on a key in neither. `b1:` names this projection; a change to it is `b2:`, read beside `b1:`, never a
 * silent change (every stored print would stop matching at one deploy). Pinned by a test.
 */
export const INK_PRINT_SCHEME = 'b1';

/** Keys the generic projection keeps (text-like blocks, and spans inside them). */
export const INK_DRAWN: ReadonlySet<string> = new Set([
  'type', 'text', 'bold', 'italic', 'content', 'level', 'title', 'columns', 'rowHeaders', 'rows', 'cells', 'caption', 'style',
  'items', 'mnemonic', 'expansion', 'presentation', 'steps', 'prompt', 'reveal', 'questionId', 'points', 'nodes', 'branches',
  'label', 'to', 'outcome', 'sources', 'play',
]);
/**
 * Keys it leaves out: never drawn, drawn only by a block with its own projection below (pictures, video, lesson), or
 * not moving a drawing.
 */
export const INK_NOT_DRAWN: ReadonlySet<string> = new Set([
  'id', 'page', 'segments', 'concept', 'go', 'block', 'part', 'chapter', 'from', 'card', 'selfTest', 'zoom', 'listen',
  'audioStandsAlone', 'minutes', 'reason', 'teaches', 'wants', 'brief', 'alt', 'longDescription', 'source', 'asset', 'video',
  'durationSec', 'chapters', 'labels', 'x', 'y', 'detail', 'kind', 'intro', 'case', 'fallback', 'hint', 'answer', 'options',
  'bins', 'bin', 'adds', 'why', 'right', 'width', 'height', 'sha256', 'origin', 'author', 'credit', 'licence', 'agreement',
  'redrawnFrom', 'retrievedAt', 'stated', 'sourceSec',
]);

type Questions = Pick<TopicDocument, 'questions'>;

function project(value: unknown, doc: Questions): unknown {
  if (Array.isArray(value)) return value.map((v) => project(v, doc));
  if (!value || typeof value !== 'object') return value;
  const o = value as Record<string, unknown>;
  return Object.keys(o)
    .filter((k) => INK_DRAWN.has(k) && o[k] !== undefined && o[k] !== false)
    .sort()
    // A play link is drawn as a chip in its own face: its presence moves words, its range does not.
    .map((k) => [k, k === 'questionId' ? question(o[k], doc) : k === 'play' ? true : project(o[k], doc)]);
}

/** A question as it is drawn: its stem, then each option's letter and words. Null when the note has no such question. */
function question(id: unknown, doc: Questions): unknown {
  const q = doc.questions.find((x) => x.id === id);
  return q ? [id, project(q.stem, doc), q.options.map((o) => [o.key, project(o.text, doc)])] : [id, null];
}

/** The projection of one block (exported for the pin test). */
export function inkLayout(block: Block, doc: Questions): unknown {
  switch (block.type) {
    case 'image':
      return ['image', block.asset.sha256, block.asset.width, block.asset.height];
    case 'labelled-image':
      return ['labelled-image', block.asset.sha256, block.asset.width, block.asset.height, block.labels.map((l) => [l.id, l.x, l.y])];
    case 'video': {
      const s = block.source;
      const chapters = (block.chapters ?? []).map((c) => [c.title, c.from, c.to]);
      return ['video', block.video.id, block.video.sha256, block.title, block.durationSec, chapters, s.origin, s.author ?? null, s.credit ?? null];
    }
    case 'question':
      return ['question', question(block.questionId, doc)];
    case 'active-lesson':
      return ['active-lesson', block.title, block.minutes, block.intro, project(block.fallback, doc)];
    case 'media-slot':
      return ['media-slot'];
    default:
      return project(block, doc);
  }
}

/** A block's ink print from its projection: `b1:` and a hash (the service's, so that the domain imports nothing). */
export type InkPrinter = (layout: unknown) => string;

/** One block as the ink of a doctor needs it: its type, print, its section (level-1 heading id, '' before the first) and the block before it. */
export interface InkBlock {
  id: string;
  type: Block['type'];
  print: string;
  section: string;
  after: string | null;
}

/** Every block of a document, by id. */
export function inkBlocks(doc: TopicDocument, printer: InkPrinter): Map<string, InkBlock> {
  const sections = sectionsOf(doc.blocks);
  return new Map(
    doc.blocks.map((b, i) => {
      const s = sections[i]!;
      return [b.id, { id: b.id, type: b.type, print: printer(inkLayout(b, doc)), section: s < 0 ? '' : doc.blocks[s]!.id, after: i > 0 ? doc.blocks[i - 1]!.id : null }] as const;
    }),
  );
}
