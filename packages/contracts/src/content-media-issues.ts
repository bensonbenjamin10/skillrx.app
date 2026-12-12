/**
 * The v2 cross-reference rules for parts, links and media (ADR-0008 §2, §3, §5, §9, §11) that a per-field schema
 * cannot say. Pure; `documentIssues` (./content-document) runs them. Paths point at the field to fix.
 */

type Path = (string | number)[];
type Add = (path: Path, message: string) => void;

interface Source {
  origin: string;
  licence: string;
  agreement?: string;
  redrawnFrom?: string;
}
interface Doc {
  blocks: ReadonlyArray<{ id: string; type: string } & Record<string, unknown>>;
  cards: ReadonlyArray<{ sourceBlockId: string; sourcePart?: string }>;
}

/** Budgets per topic (ADR-0008 §5). Per-block limits are in the block schemas. */
export const MEDIA_BUDGET = { images: 16, videos: 3, videoSeconds: 40 * 60, chapterMinSeconds: 5 } as const;

/** The part ids of a block, by the field that holds them. Algorithm nodes are checked by the algorithm rules. */
const PART_FIELDS: Readonly<Record<string, string>> = {
  table: 'rows',
  list: 'items',
  summary: 'points',
  case: 'steps',
  'labelled-image': 'labels',
  video: 'chapters',
  algorithm: 'nodes',
};

const partsOf = (b: Doc['blocks'][number]): Array<{ id: string }> => {
  const f = PART_FIELDS[b.type];
  const xs = f ? (b[f] as Array<{ id?: unknown }> | undefined) : undefined;
  return (xs ?? []).filter((x): x is { id: string } => typeof x?.id === 'string');
};

function sourceIssues(b: Doc['blocks'][number], at: Path, add: Add): void {
  const s = b.source as Source | undefined;
  if (!s) return;
  const p = [...at, 'source'];
  if (s.licence === 'agreement' && !s.agreement) add([...p, 'agreement'], 'an agreement licence names the agreement (the legal team\'s reference)');
  if (s.licence !== 'agreement' && s.agreement) add([...p, 'agreement'], 'only an agreement licence names an agreement');
  if ((s.licence === 'youtube-embed') !== (s.origin === 'youtube'))
    add([...p, 'licence'], 'a YouTube video is played under youtube-embed, and youtube-embed is only for a YouTube video');
  if (s.licence === 'youtube-embed' && b.type !== 'video') add([...p, 'licence'], 'youtube-embed is only for a video block');
  if (s.origin === 'redrawn' && !s.redrawnFrom) add([...p, 'redrawnFrom'], 'a redrawn picture says what it was redrawn from');
}

function videoIssues(b: Doc['blocks'][number], at: Path, add: Add): void {
  const dur = b.durationSec as number;
  const chapters = (b.chapters as Array<{ from: number; to: number }> | undefined) ?? [];
  chapters.forEach((c, j) => {
    const p = [...at, 'chapters', j];
    if (c.to <= c.from) add(p, 'a chapter ends after it starts');
    else if (c.to - c.from < MEDIA_BUDGET.chapterMinSeconds) add(p, `a chapter is at least ${MEDIA_BUDGET.chapterMinSeconds} seconds`);
    if (c.to > dur) add([...p, 'to'], `the chapter ends at ${c.to} s, after the video's ${dur} s`);
    const prev = chapters[j - 1];
    if (prev && c.from < prev.to) add([...p, 'from'], 'chapters are in order and do not overlap');
  });
}

/** Every span link in the document, wherever rich text sits (blocks, questions, cards), with its path. */
function* spanLinks(value: unknown, path: Path): Generator<{ path: Path; span: Record<string, unknown> }> {
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) yield* spanLinks(value[i], [...path, i]);
    return;
  }
  if (!value || typeof value !== 'object') return;
  const o = value as Record<string, unknown>;
  if (typeof o.text === 'string' && ('go' in o || 'play' in o || 'concept' in o)) yield { path, span: o };
  for (const [k, v] of Object.entries(o)) if (v && typeof v === 'object') yield* spanLinks(v, [...path, k]);
}

/** The v2 rules: part ids, anchors and play ranges, licences, chapters, alt text and the topic's media budget. */
export function mediaIssues(d: Doc & Record<string, unknown>, add: Add): void {
  const blocks = new Map(d.blocks.map((b) => [b.id, b] as const));
  const parts = new Map(d.blocks.map((b) => [b.id, new Set(partsOf(b).map((x) => x.id))] as const));
  let images = 0;
  let videos = 0;
  let seconds = 0;

  d.blocks.forEach((b, i) => {
    const at: Path = ['blocks', i];
    const f = PART_FIELDS[b.type];
    if (f && b.type !== 'algorithm') {
      const seen = new Set<string>();
      partsOf(b).forEach((x, j) => (seen.has(x.id) ? add([...at, f, j, 'id'], `part id "${x.id}" is used more than once in this block`) : seen.add(x.id)));
    }
    sourceIssues(b, at, add);
    if (b.type === 'image' || b.type === 'labelled-image') {
      images++;
      if ((b.kind === 'diagram' || b.kind === 'flowchart') && !b.longDescription)
        add([...at, 'longDescription'], `a ${b.kind as string} carries its meaning in its shape; describe it for a screen reader`);
    }
    if (b.type === 'video') {
      videos++;
      seconds += b.durationSec as number;
      videoIssues(b, at, add);
    }
  });
  if (images > MEDIA_BUDGET.images) add(['blocks'], `${images} pictures; a topic has at most ${MEDIA_BUDGET.images}`);
  if (videos > MEDIA_BUDGET.videos) add(['blocks'], `${videos} videos; a topic has at most ${MEDIA_BUDGET.videos}`);
  if (seconds > MEDIA_BUDGET.videoSeconds) add(['blocks'], `${Math.round(seconds / 60)} minutes of video; a topic has at most ${MEDIA_BUDGET.videoSeconds / 60}`);

  const anchorProblem = (block: string, part: string | undefined): string | null => {
    if (!blocks.has(block)) return `no block "${block}" in this topic`;
    if (part !== undefined && !parts.get(block)!.has(part)) return `block "${block}" has no part "${part}"`;
    if (blocks.get(block)!.type === 'media-slot') return `"${block}" is a media slot; link to the block that replaces it`;
    return null;
  };

  for (const { path, span } of spanLinks(d, [])) {
    const links = (['concept', 'go', 'play'] as const).filter((k) => span[k] !== undefined);
    if (links.length > 1) add(path, `a span links to one thing; this one has ${links.join(' and ')}`);
    const go = span.go as { block: string; part?: string } | undefined;
    if (go) {
      const problem = anchorProblem(go.block, go.part);
      if (problem) add([...path, 'go'], problem);
    }
    const play = span.play as { block: string; chapter?: string; from?: number; to?: number } | undefined;
    if (play) {
      const v = blocks.get(play.block);
      if (v?.type !== 'video') add([...path, 'play', 'block'], `"${play.block}" is not a video in this topic`);
      else {
        if (play.chapter !== undefined && (play.from !== undefined || play.to !== undefined)) add([...path, 'play'], 'a play range is a chapter or from/to, not both');
        if (play.chapter !== undefined && !parts.get(play.block)!.has(play.chapter)) add([...path, 'play', 'chapter'], `video "${play.block}" has no chapter "${play.chapter}"`);
        const dur = v.durationSec as number;
        if (play.to !== undefined && play.to <= (play.from ?? 0)) add([...path, 'play'], 'a play range ends after it starts');
        if ((play.to ?? 0) > dur || (play.from ?? 0) >= dur) add([...path, 'play'], `the range runs past the video's ${dur} s`);
      }
    }
  }

  d.cards.forEach((c, i) => {
    if (c.sourcePart === undefined || !blocks.has(c.sourceBlockId)) return;
    const problem = anchorProblem(c.sourceBlockId, c.sourcePart);
    if (problem) add(['cards', i, 'sourcePart'], problem);
  });
}

/** The block types that hold media (ADR-0008 §1). */
export const MEDIA_BLOCK_TYPES = ['image', 'labelled-image', 'video', 'active-lesson'] as const;

/**
 * What sign-off refuses about media, one line per block (ADR-0008 §1, §11): a media slot is a draft's plan, never
 * something learners see; and media blocks need the media library (`content.media`, its pins and the reader's media
 * views), which is not built yet. The server's publish and the admin connector's preview use this one rule.
 */
export function mediaNotLiveYet(blocks: ReadonlyArray<{ id: string; type: string; wants?: string; teaches?: string }>): Array<{ index: number; message: string }> {
  const media = new Set<string>(MEDIA_BLOCK_TYPES);
  return blocks.flatMap((b, index) => {
    if (b.type === 'media-slot') return [{ index, message: `"${b.id}" is a media slot (${b.wants}: ${b.teaches}); replace it with the ${b.wants} or remove it before sign-off` }];
    if (media.has(b.type)) return [{ index, message: `"${b.id}" is a ${b.type}; media cannot go live until the media library is built (ADR-0008 §4)` }];
    return [];
  });
}

/** Open media slots in a document: reported by `content:validate`, refused at publish, never failing a draft. */
export const mediaSlots = (d: { blocks: ReadonlyArray<{ id: string; type: string }> }): string[] =>
  d.blocks.filter((b) => b.type === 'media-slot').map((b) => b.id);
