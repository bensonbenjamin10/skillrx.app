import { Inject, Injectable } from '@nestjs/common';
import {
  SEARCH_CURSOR_MAX,
  SEARCH_EXCERPT_MAX,
  SEARCH_PAGE,
  SEARCH_PREVIEW,
  type SearchNoteHit,
  type SearchQuestionHit,
  type SearchQuickResponse,
  type SearchSavedHit,
} from '@skillrx/contracts';
import { type KeywordHit, type MeaningHit, type Merged, mergeHits, preview } from '../domain/search-merge';
import { allWordsQuery, anyWordQuery, excerpt, matchRanges, prefixQuery, quickRank, terms } from '../domain/search-text';
import { blockKey, type KeywordRow, type MeaningRow, type PassageHit, SEARCH_READS, SearchLegFailed, type SearchReads, type SearchScope, type Within } from '../repository/search-reads';

/**
 * The relevance floor (cosine distance, gemini-embedding-001 at 768): a doctor asking about what no note covers gets
 * nothing. Tuned on the staging eval of 13 Dec 2026 (project files skillrx/design/reviews/search-ask-staging-eval.md):
 * the nearest block of 17 real phrases sat at 0.21 to 0.33, of 5 phrases no note covers at 0.41 to 0.48. Tune it again
 * (the admin probe shows every distance) when the embedding model or the kind of notes changes.
 */
export const MEANING_FLOOR = 0.38;
/**
 * Rx's own, looser floor for the passages it is given: unlike Search, the model and the server's check of its answer
 * stand behind it, so a near miss costs nothing and a good question just past the search floor is still read.
 * Not measured on Ask Rx questions yet (the eval probed search phrases): tune it with them.
 */
export const GROUNDING_FLOOR = 0.45;
/**
 * Passages of one block Rx is given at most, and characters of other notes in all (about 4k tokens). With the open
 * note's 24,000 (grounding-read.service.ts) this stays within ai's ASK_PASSAGES_MAX_CHARS (40,000): raise them together.
 */
const ROWS_A_BLOCK = 8;
const GROUNDING_CHARS = 16_000;
/** Cosine distance never passes 2: a floor that lets every embedded passage through (the admin probe). */
const NO_FLOOR = 2;
/** Quick pass: at most this many topics and as many sections. */
const QUICK_EACH = 6;
/** Candidates read per leg: enough for the deepest page; a preview needs only a few topics' worth. */
const CANDIDATES = SEARCH_CURSOR_MAX + SEARCH_PAGE;
const PREVIEW_CANDIDATES = 30;
/** `all`'s preview: at most this many hits from one topic. */
const PREVIEW_PER_TOPIC = 2;

export type { PassageHit, SearchScope } from '../repository/search-reads';

/** The query's vector, when the meaning leg can run: embedded by the caller through ai (one embedding per search). */
export interface QueryVector {
  vector: readonly number[];
  model: string;
}

/** What a doctor saved, as the index holds it: sections by their level-1 heading's id ('' the opening), questions by id. */
export interface SavedWithin {
  sections: Within;
  questions: Within;
}

/** One kind's two legs, narrowed to `within` when given. */
interface Part {
  kind: 'block' | 'question';
  within?: Within;
}

type Found = Merged & { hit: PassageHit; topic: string };

/** Block kinds whose passage opens with the block's own title ("title: body", `blockPieces`). */
const TITLED = new Set(['trap']);

const flat = (s: string): string => s.replace(/\s+/g, ' ').trim();

/**
 * A callout's passage without its own title: the body after "title: " in its first passage (compared with white
 * space flattened, as long text is rejoined when it is cut), nothing when the passage holds only the title or a part
 * of it, and a later passage of a long callout as it is.
 */
export function bodyOf(text: string, title: string | null): string {
  if (title === null) return text;
  const [t, own] = [flat(text), flat(title)];
  if (own.startsWith(t)) return '';
  return t.startsWith(`${own}: `) ? t.slice(own.length + 2) : text;
}

/** `title`: the block's own, when it has one; the excerpt is then cut from the body (`bodyOf`). */
const noteHit = (h: PassageHit, matchedBy: Merged['matchedBy'], ts: string[], title: string | null = null): SearchNoteHit => ({
  topic: { slug: h.topicSlug, title: h.topicTitle },
  chapter: { number: h.chapterNumber, title: h.chapterTitle },
  anchor: { block: h.anchorId, part: h.part },
  blockType: h.blockType,
  section: h.section,
  blockTitle: title === null ? null : { text: title, matches: matchRanges(title, ts) },
  ...excerpt(bodyOf(h.text, title), ts, SEARCH_EXCERPT_MAX),
  page: h.pageFrom === null ? null : `${h.bookShortLabel} p.${h.pageFrom}`,
  matchedBy,
});

const questionHit = (h: PassageHit, matchedBy: Merged['matchedBy'], ts: string[]): SearchQuestionHit => ({
  topic: { slug: h.topicSlug, title: h.topicTitle },
  questionId: h.anchorId,
  block: h.part,
  section: h.section,
  ...excerpt(h.text, ts, SEARCH_EXCERPT_MAX),
  matchedBy,
  // Content knows no doctor's answers: learning sets it for the doctor who searched.
  standing: 'notTried',
});

export interface SectionResult<T> {
  state: 'ok' | 'no_match' | 'unavailable';
  items: T[];
  next: string | null;
  /** The meaning leg was given a vector and failed: these results are keywords only. */
  meaningFailed: boolean;
}

/**
 * Search over content's index of live notes (R1-23, ADR-0014), for learning's search routes. Keywords and meaning
 * are read separately, so one leg failing only narrows the answer; they are merged keyword-first, one hit per block.
 * Every read takes the doctor's scope; results show a short excerpt and never a question's options or answers.
 */
@Injectable()
export class SearchReadService {
  constructor(@Inject(SEARCH_READS) private readonly reads: SearchReads) {}

  bookTitle(specialtyId: string): Promise<string | null> {
    return this.reads.bookTitle(specialtyId);
  }

  async quick(scope: SearchScope, q: string): Promise<SearchQuickResponse> {
    const ts = terms(q);
    const contains = q.toLowerCase().replace(/\s+/g, ' ').trim();
    if (!ts.length) return { topics: [], sections: [] };
    // Titles containing the whole query; the domain ranks exact → prefix → word-start → contains.
    const rows = await this.reads.quick(scope, contains, 50).catch((e: unknown) => {
      if (e instanceof SearchLegFailed) return [];
      throw e;
    });
    const ranked = (kind: 'topic' | 'heading') =>
      rows
        .filter((r) => r.kind === kind)
        .map((r) => ({ r, rank: quickRank(r.title, contains, ts) }))
        .filter((x): x is { r: (typeof rows)[number]; rank: number } => x.rank !== null)
        .sort((a, b) => a.rank - b.rank || a.r.title.length - b.r.title.length || a.r.title.localeCompare(b.r.title))
        .slice(0, QUICK_EACH)
        .map((x) => x.r);
    return {
      topics: ranked('topic').map((r) => ({ slug: r.topicSlug, title: r.topicTitle, chapter: { number: r.chapterNumber, title: r.chapterTitle }, matches: matchRanges(r.title, ts) })),
      sections: ranked('heading').map((r) => ({ topic: { slug: r.topicSlug, title: r.topicTitle }, anchor: r.anchorId!, title: r.title, matches: matchRanges(r.title, ts) })),
    };
  }

  /**
   * Notes or questions for `q`: a preview of {@link SEARCH_PREVIEW} (`all`; `next` "0" when there are more, to search
   * that scope alone) or a page of {@link SEARCH_PAGE} from `offset`.
   */
  notes(scope: SearchScope, q: string, vector: Promise<QueryVector | null>, page: { preview: boolean; offset: number }): Promise<SectionResult<SearchNoteHit>> {
    return this.section(scope, 'block', q, vector, page, (h, by, ts, titles) => noteHit(h, by, ts, titles.get(blockKey(h.topicSlug, h.anchorId)) ?? null));
  }

  questions(scope: SearchScope, q: string, vector: Promise<QueryVector | null>, page: { preview: boolean; offset: number }): Promise<SectionResult<SearchQuestionHit>> {
    return this.section(scope, 'question', q, vector, page, questionHit);
  }

  /**
   * Inside what the doctor saved: the passages of their saved sections and the stems of their saved questions, in one
   * list, best first, a page of {@link SEARCH_PAGE} from `offset`. A kind with nothing saved runs no leg. `partial`:
   * one kind could not be searched while the other found something, so the list may be short (sent as it is, apart
   * from `degraded`, which means keywords only). `unavailable` whenever
   * "nothing found" would be a guess: a kind the doctor has saves of did not answer and nothing else was found.
   */
  async saved(scope: SearchScope, q: string, vector: Promise<QueryVector | null>, offset: number, within: SavedWithin): Promise<SectionResult<SearchSavedHit> & { partial: boolean }> {
    const parts: Part[] = [];
    if (within.sections.length) parts.push({ kind: 'block', within: within.sections });
    if (within.questions.length) parts.push({ kind: 'question', within: within.questions });
    if (!parts.length) return { state: 'no_match', items: [], next: null, meaningFailed: false, partial: false };
    const { ts, merged, meaningFailed, unanswered } = await this.found(scope, parts, q, vector, CANDIDATES);
    if (unanswered && !merged.length) return { state: 'unavailable', items: [], next: null, meaningFailed, partial: false };
    const { chosen, ...list } = paged(merged, { preview: false, offset });
    const titles = await this.titles(chosen);
    const shape = (m: Found): SearchSavedHit =>
      m.hit.kind === 'block' ? { kind: 'note', ...noteHit(m.hit, m.matchedBy, ts, titles.get(blockKey(m.hit.topicSlug, m.hit.anchorId)) ?? null) } : { kind: 'question', ...questionHit(m.hit, m.matchedBy, ts) };
    return { ...list, items: chosen.map(shape), meaningFailed, partial: unanswered > 0 };
  }

  /**
   * The passages of the doctor's notes that best match `q` (blocks only, merged keyword first), for Rx's grounding;
   * `exceptTopic` leaves out the note Rx already holds whole. The best `limit` blocks, each with every passage of it
   * that either leg found (a table's rows are passages of their own, and "compare prerenal and intrinsic" needs both
   * rows; staging re-run of 13 Dec 2026), at most {@link ROWS_A_BLOCK} a block and {@link GROUNDING_CHARS} in all.
   * A failed leg only narrows the list; `failed` says that no leg answered at all.
   */
  async passages(scope: SearchScope, q: string, vector: QueryVector | null, limit: number, exceptTopic: string | null): Promise<{ hits: PassageHit[]; failed: boolean }> {
    const ts = terms(q);
    const [all, prefix, any] = [allWordsQuery(ts), prefixQuery(ts), anyWordQuery(ts)];
    const [kw, mn] = await Promise.all([
      all && prefix && any ? settle(this.reads.keyword(scope, 'block', { all, prefix, any, raw: q }, PREVIEW_CANDIDATES)) : Promise.resolve<KeywordRow[]>([]),
      vector ? settle(this.reads.meaning(scope, 'block', vector.vector, vector.model, GROUNDING_FLOOR, PREVIEW_CANDIDATES)) : Promise.resolve<MeaningRow[] | null>(null),
    ]);
    // A block's rows in the order they earned their place: every word, then near in meaning, then some of the words
    // (so the cap never drops the row that made the block qualify; PR 59 review M1).
    const words = kw ?? [];
    const found = [...words.filter((r) => r.whole), ...(mn ?? []), ...words.filter((r) => !r.whole)].filter((r) => r.topicSlug !== exceptTopic);
    const blocks = mergeHits(keywordHits(kw ?? [], vector?.model ?? null), (mn ?? []).map((r) => ({ key: r.key, distance: r.distance })), mn !== null)
      .filter((m) => found.some((r) => r.key === m.key))
      .slice(0, limit);
    const hits: PassageHit[] = [];
    let chars = 0;
    for (const b of blocks) {
      const rows: PassageHit[] = [];
      for (const r of found) if (r.key === b.key && rows.length < ROWS_A_BLOCK && !rows.some((x) => x.part === r.part && x.text === r.text)) rows.push(r);
      for (const r of rows) if ((chars += r.text.length) <= GROUNDING_CHARS) hits.push(r);
    }
    // Failed: a leg was tried and none answered, so "nothing found" would be a guess.
    return { hits, failed: kw === null && (!vector || mn === null) };
  }

  /**
   * Both legs as they come, for the admin probe, each as deep as a doctor's search reads it; the meaning leg without
   * its floor (every distance). Null: that leg failed, or (meaning) had no vector.
   */
  async legs(scope: SearchScope, q: string, vector: QueryVector | null): Promise<{ keyword: KeywordRow[] | null; meaning: MeaningRow[] | null }> {
    const ts = terms(q);
    const [all, prefix, any] = [allWordsQuery(ts), prefixQuery(ts), anyWordQuery(ts)];
    const [keyword, meaning] = await Promise.all([
      all && prefix && any ? settle(this.reads.keyword(scope, 'block', { all, prefix, any, raw: q }, CANDIDATES)) : Promise.resolve<KeywordRow[]>([]),
      vector ? settle(this.reads.meaning(scope, 'block', vector.vector, vector.model, NO_FLOOR, CANDIDATES)) : Promise.resolve<MeaningRow[] | null>(null),
    ]);
    return { keyword, meaning };
  }

  private async section<T>(
    scope: SearchScope,
    kind: 'block' | 'question',
    q: string,
    vector: Promise<QueryVector | null>,
    page: { preview: boolean; offset: number },
    shape: (h: PassageHit, matchedBy: 'keyword' | 'meaning' | 'both', ts: string[], titles: ReadonlyMap<string, string>) => T,
  ): Promise<SectionResult<T>> {
    const { ts, merged, meaningFailed, unanswered } = await this.found(scope, [{ kind }], q, vector, page.preview ? PREVIEW_CANDIDATES : CANDIDATES);
    // Unavailable only when no leg answered: keywords failed, and meaning failed or did not run.
    if (unanswered) return { state: 'unavailable', items: [], next: null, meaningFailed };
    const { chosen, ...list } = paged(merged, page);
    const titles = await this.titles(chosen);
    return { ...list, items: chosen.map((m) => shape(m.hit, m.matchedBy, ts, titles)), meaningFailed };
  }

  /** The own titles of the callouts among the hits shown; a read that fails only leaves those rows titled by their section. */
  private async titles(shown: readonly Found[]): Promise<ReadonlyMap<string, string>> {
    const blocks = shown.filter((m) => m.hit.kind === 'block' && TITLED.has(m.hit.blockType)).map((m) => ({ slug: m.hit.topicSlug, block: m.hit.anchorId }));
    if (!blocks.length) return new Map();
    return this.reads.blockTitles(blocks).catch((e: unknown) => {
      if (e instanceof SearchLegFailed) return new Map<string, string>();
      throw e;
    });
  }

  /**
   * Runs each part's two legs and merges all their rows keyword-first, one hit per block or question. `unanswered`:
   * parts neither of whose legs answered (keywords failed, and meaning failed or did not run).
   */
  private async found(scope: SearchScope, parts: readonly Part[], q: string, vector: Promise<QueryVector | null>, limit: number): Promise<{ ts: string[]; merged: Found[]; meaningFailed: boolean; unanswered: number }> {
    const ts = terms(q);
    const all = allWordsQuery(ts);
    const prefix = prefixQuery(ts);
    const any = anyWordQuery(ts);
    // Keywords start at once; meaning waits for the query's vector (embedded once, in parallel, by the caller).
    let hadVector = false;
    let model: string | null = null;
    const legs = await Promise.all(
      parts.map((p) =>
        Promise.all([
          all && prefix && any ? settle(this.reads.keyword(scope, p.kind, { all, prefix, any, raw: q }, limit, p.within)) : Promise.resolve<KeywordRow[]>([]),
          vector.then((v) => {
            hadVector = v !== null;
            model = v?.model ?? null;
            return v ? settle(this.reads.meaning(scope, p.kind, v.vector, v.model, MEANING_FLOOR, limit, p.within)) : Promise.resolve<MeaningRow[] | null>(null);
          }),
        ]),
      ),
    );
    const rows = new Map<string, PassageHit>();
    const keyword: KeywordHit[] = [];
    const meaning: MeaningHit[] = [];
    // Blocks whose own meaning leg answered: only they need it for a some-words hit. Question stems keep their
    // some-word hits: a stem withholds the very word a doctor searches by (the diagnosis), and stems were not in the
    // eval that set the rule.
    const strict = new Set<string>();
    let unanswered = 0;
    let meaningFailed = false;
    legs.forEach(([kw, mn], i) => {
      if (kw === null && mn === null) unanswered++;
      if (hadVector && mn === null) meaningFailed = true;
      for (const r of [...(kw ?? []), ...(mn ?? [])]) {
        if (!rows.has(r.key)) rows.set(r.key, r);
        if (mn !== null && parts[i]!.kind === 'block') strict.add(r.key);
      }
      keyword.push(...keywordHits(kw ?? [], model));
      meaning.push(...(mn ?? []).map((r) => ({ key: r.key, distance: r.distance })));
    });
    // One hit per block: a long block's several passages count once, at their best.
    const merged = mergeHits(keyword, meaning, (key) => strict.has(key)).map((m) => ({ ...m, hit: rows.get(m.key)!, topic: rows.get(m.key)!.topicSlug }));
    return { ts, merged, meaningFailed, unanswered };
  }
}

/** A preview of {@link SEARCH_PREVIEW} (`next` "0" when there are more) or a page of {@link SEARCH_PAGE} from `offset`: the hits to show (`chosen`). */
function paged(merged: readonly Found[], page: { preview: boolean; offset: number }): { state: 'ok' | 'no_match'; chosen: Found[]; next: string | null } {
  if (!merged.length) return { state: 'no_match', chosen: [], next: null };
  const chosen = page.preview ? preview(merged, SEARCH_PREVIEW, PREVIEW_PER_TOPIC) : merged.slice(page.offset, page.offset + SEARCH_PAGE);
  const end = page.offset + SEARCH_PAGE;
  const next = page.preview ? (merged.length > chosen.length ? '0' : null) : end < merged.length && end <= SEARCH_CURSOR_MAX ? String(end) : null;
  return { state: chosen.length ? 'ok' : 'no_match', chosen, next };
}

/**
 * Keyword rows for the merge. A passage with no vector of the model in use (just published, being re-embedded, or
 * refused by the vendor) cannot be read by the meaning leg, so its words alone still count: it is treated as whole.
 */
const keywordHits = (rows: readonly KeywordRow[], model: string | null) => rows.map((r) => ({ key: r.key, strong: r.strong, whole: r.whole || (model !== null && r.embedModel !== model), rank: r.rank }));

/** A leg's rows, or null when it failed (its section degrades; any other error is a bug and propagates). */
async function settle<T>(p: Promise<T[]>): Promise<T[] | null> {
  try {
    return await p;
  } catch (e) {
    if (e instanceof SearchLegFailed) return null;
    throw e;
  }
}
