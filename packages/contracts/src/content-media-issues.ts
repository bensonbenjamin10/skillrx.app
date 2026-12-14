import { noDerivatives, SIMULATED_CREDIT } from './content-media';
import { lessonIssues, lessonPartIds } from './content-lesson';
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
  credit: string;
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
  if (b.type === 'active-lesson') return lessonPartIds(b as Parameters<typeof lessonPartIds>[0]).map((id) => ({ id }));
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
  if (noDerivatives(s.licence) && (s.origin === 'redrawn' || s.origin === 'generated'))
    add([...p, 'licence'], 'a no-derivatives picture is shown as it is; a redraw or a generated picture is our own');
  if (s.origin === 'generated' && s.licence !== 'own') add([...p, 'licence'], 'a generated picture is our own (licence own)');
  if (s.origin === 'generated' && !SIMULATED_CREDIT.test(s.credit)) add([...p, 'credit'], 'a generated picture\'s credit says "Simulated" (e.g. "Simulated teaching image, SkillRx")');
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

/**
 * A lesson follows reading and closes its section (ADR-0012 §1a): never before the section's text, and nothing but its
 * questions between it and the next section, the summary or the end.
 */
function lessonPlacement(blocks: ReadonlyArray<Record<string, unknown>>, i: number, add: Add): void {
  const prev = blocks[i - 1];
  if (!prev || prev.type === 'heading') add(['blocks', i], 'a lesson comes after the reading it practises, never first in a section');
  for (let j = i + 1; j < blocks.length; j++) {
    const b = blocks[j]!;
    if ((b.type === 'heading' && b.level === 1) || b.type === 'summary') break;
    if (b.type !== 'question') return add(['blocks', i], 'a lesson closes its section; move it after the section\'s reading (only its questions may follow)');
  }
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
    if (b.type === 'active-lesson') {
      lessonIssues(b as unknown as Parameters<typeof lessonIssues>[0], at, add);
      lessonPlacement(d.blocks, i, add);
    }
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

/** The picture blocks: our stored copy, pinned by the file's sha256 and its size (ADR-0008 §4). */
export const PICTURE_BLOCK_TYPES = ['image', 'labelled-image'] as const;

/**
 * The media block types learners can be shown today. A type joins this list in the same change that ships its reader
 * view, so sign-off can never publish a block the app cannot draw. Pictures since R1-28 part 2b, video since R1-31;
 * active lessons (our own steps, ADR-0012) join with their reader view.
 */
export const MEDIA_LIVE_TYPES: readonly string[] = ['image', 'labelled-image', 'video', 'active-lesson'];

/** A picture's pin: the sha256 and pixel size of the original the doctor signed off. */
export interface PictureAsset {
  sha256: string;
  width: number;
  height: number;
}

/** What the media library holds for a pinned picture's file: its size, the licence it was imported under, and its offline weight. */
export interface HeldPicture {
  sha256: string;
  width: number;
  height: number;
  licence: string;
  /** The agreement reference it was imported under (`LEGAL-PENDING` while the legal team has not cleared it). */
  agreement?: string | undefined;
  credit: string;
  /** Bytes of the size a tablet loads (the largest stored size no wider than 1280). */
  tabletBytes: number;
}

/** What the media library holds for a pinned video's manifest hash: our id, whether its host has it ready, its length and credit. */
export interface HeldVideo {
  id: string;
  sha256: string;
  status: 'ready' | 'processing' | 'unavailable';
  durationSec: number;
  licence: string;
  agreement?: string | undefined;
  credit: string;
  /** Its host. */
  provider?: string | undefined;
  /** A part of a lecture (R1-105): where it sits in the lecture, and the lecture's length; null or absent for a whole video. */
  part?: { from: number; to: number; sourceSec: number } | null | undefined;
}

/** The library lookups sign-off runs a document's pins against (each by sha256). Left out, nothing is held. */
export interface MediaHeld {
  picture?: (sha256: string) => HeldPicture | undefined;
  video?: (sha256: string) => HeldVideo | undefined;
}

/** A video block may say it runs this many seconds more or less than the library measured (hosts round). */
export const VIDEO_LENGTH_SLACK_SECONDS = 2;

/** ADR-0008 §5: a topic's pictures at tablet width weigh at most this much (what offline keeps). */
export const TOPIC_PICTURE_BYTES = 4 * 1024 * 1024;

const mb = (n: number): string => `${(n / 1024 / 1024).toFixed(1)} MB`;

/** The fields of a block that sign-off's media check reads. */
export interface MediaCheckBlock {
  id: string;
  type: string;
  wants?: string;
  teaches?: string;
  asset?: PictureAsset;
  video?: { id: string; sha256: string };
  durationSec?: number;
  part?: { from: number; to: number; sourceSec: number } | undefined;
  chapters?: readonly unknown[];
  source?: { licence: string; agreement?: string | undefined; credit: string };
}

/**
 * A block may not name another agreement than its library entry: above all, a picture the library holds as
 * `LEGAL-PENDING` (ADR-0024) cannot be credited in a note under a cleared reference.
 */
const agreementDiffers = (s: { agreement?: string | undefined }, h: { licence: string; agreement?: string | undefined }): boolean =>
  h.licence === 'agreement' && h.agreement !== undefined && s.agreement !== h.agreement;
const agreementLine = (id: string, what: string, s: { agreement?: string | undefined }, h: { agreement?: string | undefined }): string =>
  `"${id}" credits the ${what} under agreement ${s.agreement ?? '(none)'}; it was imported under ${h.agreement}`;

/**
 * A pinned video must be in our library under the same id, ready on its host, as long as the block says (within
 * `VIDEO_LENGTH_SLACK_SECONDS`), and credited as it was imported. The play route checks the pin again on every play.
 */
function videoHeldIssues(b: MediaCheckBlock, h: HeldVideo | undefined): string[] {
  const pin = b.video!;
  if (!h) return [`"${b.id}" pins a video (${pin.id}, sha256 ${pin.sha256.slice(0, 12)}…) that is not in the media library; import it first (import_video)`];
  if (h.id !== pin.id) return [`"${b.id}" pins the video as ${pin.id}; the library holds that manifest as ${h.id}`];
  if (h.status === 'unavailable') return [`"${b.id}": video ${pin.id} is no longer available on its host; pin another or remove the block`];
  if (h.status !== 'ready') return [`"${b.id}": video ${pin.id} is still processing on its host; run check_video once the host has prepared it`];
  const out: string[] = [];
  if (b.durationSec !== undefined && Math.abs(b.durationSec - h.durationSec) > VIDEO_LENGTH_SLACK_SECONDS)
    out.push(`"${b.id}" says the video runs ${b.durationSec} s; the library measured ${h.durationSec} s`);
  if (b.source && b.source.licence !== h.licence) out.push(`"${b.id}" credits the video under ${b.source.licence}; it was imported under ${h.licence}`);
  else if (b.source && agreementDiffers(b.source, h)) out.push(agreementLine(b.id, 'video', b.source, h));
  if (b.source && b.source.credit !== h.credit) out.push(`"${b.id}" credits the video as "${b.source.credit}"; the credit it was imported with is "${h.credit}"`);
  return [...out, ...partIssues(b, h)];
}

const partWords = (p: { from: number; to: number; sourceSec: number }): string => `from ${p.from} s to ${p.to} s of ${p.sourceSec} s`;
/**
 * A part (R1-105, ADR-0027): the block says where it sits in its lecture, exactly as the library holds it, so every app
 * can draw "Plays 12:40 to 13:48 · of a 48 min lecture" from the note alone; a whole video carries no part. A YouTube
 * part plays in YouTube's own player with YouTube's times, so it has no chapters (design ruling, plan F).
 */
function partIssues(b: MediaCheckBlock, h: HeldVideo): string[] {
  const held = h.part ?? null;
  if (!held) return b.part ? [`"${b.id}" says it is a part of a lecture; video ${h.id} is a whole video, so leave "part" out`] : [];
  const out: string[] = [];
  if (!b.part) out.push(`"${b.id}": video ${h.id} is a part of a lecture; add "part": { "from": ${held.from}, "to": ${held.to}, "sourceSec": ${held.sourceSec} }`);
  else if (b.part.from !== held.from || b.part.to !== held.to || b.part.sourceSec !== held.sourceSec)
    out.push(`"${b.id}" says the part runs ${partWords(b.part)}; the library holds video ${h.id} as ${partWords(held)}`);
  if (h.provider === 'youtube' && (b.chapters?.length ?? 0) > 0) out.push(`"${b.id}" is a part of a YouTube lecture, which plays in YouTube's own player: leave its chapters out`);
  return out;
}

/**
 * What sign-off refuses about media (ADR-0008 §1, §3, §4, §5, §11), one line per problem with its block's index: a
 * media slot is a draft's plan, never something learners see; a picture must be in our media library, ready, at the
 * pinned size, and credited under the licence it was imported with (`held.picture` looks the file up by sha256); a
 * video likewise by its manifest hash (`held.video`, see `videoHeldIssues`); the topic's
 * pictures fit the offline budget; and a media type goes live only once the reader can show it (`MEDIA_LIVE_TYPES`).
 * The server's publish and the admin connector's preview use this one rule.
 */
export function mediaNotLiveYet(
  blocks: ReadonlyArray<MediaCheckBlock>,
  held: MediaHeld = {},
): Array<{ index: number; message: string }> {
  const picture = held.picture ?? (() => undefined);
  const media = new Set<string>(MEDIA_BLOCK_TYPES);
  const pictures = new Set<string>(PICTURE_BLOCK_TYPES);
  const out: Array<{ index: number; message: string }> = [];
  const weighed = new Map<string, number>();
  blocks.forEach((b, index) => {
    const add = (message: string): void => {
      out.push({ index, message });
    };
    if (b.type === 'media-slot') {
      add(`"${b.id}" is a media slot (${b.wants}: ${b.teaches}); replace it with the ${b.wants} or remove it before sign-off`);
      return;
    }
    if (!media.has(b.type)) return;
    if (pictures.has(b.type) && b.asset) {
      const a = b.asset;
      const h = picture(a.sha256);
      if (!h) {
        add(`"${b.id}" pins a picture (sha256 ${a.sha256.slice(0, 12)}…) that is not in the media library; import it first (import_image)`);
        return;
      }
      if (h.width !== a.width || h.height !== a.height) {
        add(`"${b.id}" pins the picture at ${a.width}×${a.height}; the library holds it at ${h.width}×${h.height}: pin that size`);
        return;
      }
      if (b.source && b.source.licence !== h.licence) add(`"${b.id}" credits the picture under ${b.source.licence}; it was imported under ${h.licence}`);
      else if (b.source && agreementDiffers(b.source, h)) add(agreementLine(b.id, 'picture', b.source, h));
      if (b.source && b.source.credit !== h.credit) add(`"${b.id}" credits the picture as "${b.source.credit}"; the credit it was imported with is "${h.credit}"`);
      weighed.set(a.sha256, h.tabletBytes);
    }
    if (b.type === 'video' && b.video) videoHeldIssues(b, held.video?.(b.video.sha256)).forEach(add);
    if (!MEDIA_LIVE_TYPES.includes(b.type)) add(`"${b.id}" is a ${b.type} block; the app cannot show ${b.type} blocks yet, so it cannot go live (ADR-0008 §4)`);
  });
  const total = [...weighed.values()].reduce((x, y) => x + y, 0);
  if (total > TOPIC_PICTURE_BYTES) out.push({ index: -1, message: `the topic's pictures weigh ${mb(total)} at tablet width; at most ${mb(TOPIC_PICTURE_BYTES)} (ADR-0008 §5)` });
  return out;
}

/** The pictures a document pins, for one library lookup before `mediaNotLiveYet`. */
export const pictureAssets = (blocks: ReadonlyArray<{ type: string; asset?: PictureAsset }>): PictureAsset[] =>
  blocks.filter((b) => (PICTURE_BLOCK_TYPES as readonly string[]).includes(b.type) && b.asset).map((b) => b.asset!);

/** The videos a document pins, for the same lookup. */
export const videoPins = (blocks: ReadonlyArray<{ type: string; video?: { id: string; sha256: string } }>): Array<{ id: string; sha256: string }> =>
  blocks.filter((b) => b.type === 'video' && b.video).map((b) => b.video!);

/** Open media slots in a document: reported by `content:validate`, refused at publish, never failing a draft. */
export const mediaSlots = (d: { blocks: ReadonlyArray<{ id: string; type: string }> }): string[] =>
  d.blocks.filter((b) => b.type === 'media-slot').map((b) => b.id);
