import { type Block, sectionsOf, type TopicDocument } from '@skillrx/contracts';

/**
 * What decides where a doctor's ink lands on a block (R1-24, Pen plan v2.1, review H7), as one fingerprint: ink written
 * on a block whose print has changed is shown dimmed ("Written before this section changed"). Only what moves the
 * drawing counts:
 * - text-like blocks: the drawn words with bold and italic, in order (parts, cells, items, steps, nodes included),
 *   the heading's level, a table's columns and row headers; never a page number, the depths that see it, a concept,
 *   go or play link on a span, a picture's source or licence, alt text, a listen line or a default switch;
 * - pictures: the stored file's hash and size, and a labelled picture's label ids and places;
 * - a video: its media pin;
 * - a question block: the question's words, from the note's questions.
 * `b1:` names this projection. A change to it is `b2:`, read beside `b1:`, never a silent change: every stored
 * print would stop matching at one deploy. Pinned by a test.
 */
export const INK_PRINT_SCHEME = 'b1';

/** Keys that never move where ink lands. */
const SKIP = new Set(['id', 'page', 'segments', 'source', 'alt', 'listen', 'audioStandsAlone', 'card', 'selfTest', 'zoom', 'concept', 'go', 'play']);

/** A span is its words and their weight; everything else on it (links) is left out. */
const isSpan = (x: Record<string, unknown>): boolean => typeof x.text === 'string' && !('id' in x) && !('type' in x);

function project(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(project);
  if (!value || typeof value !== 'object') return value;
  const o = value as Record<string, unknown>;
  if (isSpan(o)) return [o.text, o.bold ? 1 : 0, o.italic ? 1 : 0];
  return Object.keys(o)
    .filter((k) => !SKIP.has(k) && o[k] !== undefined)
    .sort()
    .map((k) => [k, project(o[k])]);
}

/** The projection of one block (exported for the pin test). */
export function inkLayout(block: Block, doc: Pick<TopicDocument, 'questions'>): unknown {
  switch (block.type) {
    case 'image':
      return ['image', block.asset.sha256, block.asset.width, block.asset.height];
    case 'labelled-image':
      return ['labelled-image', block.asset.sha256, block.asset.width, block.asset.height, block.labels.map((l) => [l.id, l.x, l.y])];
    case 'video':
      return ['video', block.video.id, block.video.sha256];
    case 'question': {
      const q = doc.questions.find((x) => x.id === block.questionId);
      return ['question', block.questionId, q ? project({ stem: q.stem, options: q.options }) : null];
    }
    default:
      return project(block);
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
