import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { type SQL, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import { log } from '../../../platform/log';
import { pgCode } from '../../../platform/pg-code';
import { blockKey, type KeywordQuery, type KeywordRow, type MeaningRow, type QuickRow, SearchLegFailed, type SearchReads, type SearchScope, type Within } from './search-reads';

/** Each leg's own limit (plan M10): a slow leg loses its section, never the whole search. */
const KEYWORD_TIMEOUT = '1500ms';
/**
 * Search legs in flight per process at most: each holds a pooled connection for its transaction, and the reader and
 * everything else share that pool. A leg waiting for a slot waits at most LEG_QUEUE_MS, then its section is unavailable.
 */
const LEGS_IN_FLIGHT = 4;
const LEG_QUEUE_MS = 1500;
const MEANING_TIMEOUT = '2500ms';
/** A handful of blocks read out of their notes: quick, and a slow one only costs the rows their own titles. */
const TITLES_TIMEOUT = '500ms';
/** The results are already found: the titles do not hold them up for a slot. */
const TITLES_QUEUE_MS = 150;

const passageColumns = sql`
  t.id::text || ':' || p.kind || ':' || p.anchor_id as "key", t.slug as "topicSlug", p.title as "topicTitle",
  c.number as "chapterNumber", c.title as "chapterTitle", p.kind, p.anchor_id as "anchorId", p.part,
  p.block_type as "blockType", p.section, p.text, p.page_from as "pageFrom", b.short_label as "bookShortLabel"`;

/**
 * Live versions only, the doctor's specialty's books, their depth: the scope comes before any ranking. The depth is
 * the reader's rule (`depthIn`): a passage of a block that names segments is for those, and for a doctor whose
 * segment its note does not serve. A row with no `topic_segments` yet (null, so the last term is null) keeps the
 * older, narrower rule until the indexer fills it.
 */
const scoped = (s: SearchScope) => sql`
  from content.search_passages p
  join content.topics t on t.id = p.topic_id and t.live_version_id = p.version_id
  join content.books b on b.id = p.book_id and b.specialty_id = ${s.specialtyId}
  join content.chapters c on c.id = t.chapter_id
  where ${s.segment ? sql`(p.segments is null or ${s.segment} = any(p.segments) or ${s.segment} <> all(p.topic_segments))` : sql`true`}`;

/**
 * Only what the doctor saved, when `within` is given: a block passage by its section, a question by its own id. The
 * pairs travel as one json parameter, so the statement is the same for any count and an empty list is simply false.
 */
const inside = (kind: 'block' | 'question', within: Within | undefined) =>
  within
    ? sql`and (t.slug, ${kind === 'block' ? sql`p.section_id` : sql`p.anchor_id`}) in (select w.slug, w.id from jsonb_to_recordset(${JSON.stringify(within)}::jsonb) as w(slug text, id text))`
    : sql``;

/** Best first before the limit, so a long book never drops the title that is the query: whole, starts with, earliest, shortest. */
const best = (col: SQL, q: string) => sql`(lower(${col}) = ${q}) desc, (lower(${col}) like ${likeStart(q)}) desc, position(${q} in lower(${col})), length(${col})`;
const likeStart = (s: string) => `${s.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;

/** `%`, `_` and `\` taken literally in a LIKE pattern. */
const like = (s: string) => `%${s.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;

@Injectable()
export class DrizzleSearchReads implements SearchReads {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async bookTitle(specialtyId: string): Promise<string | null> {
    const rows = (await this.handle.db.execute(sql`
      select b.title, b.edition, count(t.id) filter (where t.live_version_id is not null) as live
        from content.books b left join content.chapters c on c.book_id = b.id left join content.topics t on t.chapter_id = c.id
       where b.specialty_id = ${specialtyId}
       group by b.id having count(t.id) filter (where t.live_version_id is not null) > 0 order by b.created_at, b.slug limit 1`)) as unknown as Array<{ title: string; edition: string; live: number }>;
    const b = rows[0];
    return b && Number(b.live) > 0 ? `${b.title} ${b.edition}` : null;
  }

  async quick(scope: SearchScope, contains: string, limit: number): Promise<QuickRow[]> {
    const pattern = like(contains);
    return this.leg(KEYWORD_TIMEOUT, 'quick', sql`
      (select * from (select distinct on (t.id) 'topic' as kind, t.slug as "topicSlug", p.title as "topicTitle", c.number as "chapterNumber",
              c.title as "chapterTitle", null::text as "anchorId", p.title
         ${scoped(scope)} and p.title ilike ${pattern}
        order by t.id) x
        order by ${best(sql`x.title`, contains)} limit ${limit})
      union all
      (select 'heading', t.slug, p.title, c.number, c.title, p.anchor_id, p.text
         ${scoped(scope)} and p.kind = 'block' and p.block_type = 'heading' and p.text ilike ${pattern}
        order by ${best(sql`p.text`, contains)} limit ${limit})`);
  }

  async keyword(scope: SearchScope, kind: 'block' | 'question', q: KeywordQuery, limit: number, within?: Within): Promise<KeywordRow[]> {
    const exact = sql`to_tsquery('simple', ${q.all})`;
    const prefix = sql`to_tsquery('simple', ${q.prefix})`;
    const stems = sql`plainto_tsquery('english', ${q.raw})`;
    const any = sql`to_tsquery('english', ${q.any})`;
    const prefixStems = sql`to_tsquery('english', ${q.prefix})`;
    // Exact words first (MI is MI, never Mitral), then every stem: strong. `whole`: every word is there, the last at
    // least as the start of a word (exact or by stem); anything less holds only some of the words. Every-word rows come
    // before some-word rows, so the limit never cuts the first to keep the second.
    const rows = await this.leg<KeywordRow & { rank: string | number }>(KEYWORD_TIMEOUT, 'keyword', sql`
      select ${passageColumns}, p.embed_model as "embedModel",
             (p.tsv @@ ${exact} or (numnode(${stems}) > 0 and p.tsv @@ ${stems})) as strong,
             (p.tsv @@ ${exact} or p.tsv @@ ${prefix} or (numnode(${stems}) > 0 and p.tsv @@ ${stems}) or (numnode(${prefixStems}) > 0 and p.tsv @@ ${prefixStems})) as whole,
             ts_rank_cd(p.tsv, ${exact} || ${any}) + (case when p.tsv @@ ${exact} then 1 else 0 end) as rank
        ${scoped(scope)} and p.kind = ${kind} ${inside(kind, within)} and p.tsv @@ (${exact} || ${prefix} || ${any})
       order by strong desc, whole desc, rank desc, p.id
       limit ${limit}`);
    return rows.map((r) => ({ ...r, rank: Number(r.rank) }));
  }

  async meaning(scope: SearchScope, kind: 'block' | 'question', vector: readonly number[], model: string, floor: number, limit: number, within?: Within): Promise<MeaningRow[]> {
    const v = `[${vector.join(',')}]`;
    const rows = await this.leg<MeaningRow & { distance: string | number }>(MEANING_TIMEOUT, 'meaning', sql`
      select ${passageColumns}, (p.embedding <=> ${v}::vector) as distance
        ${scoped(scope)} and p.kind = ${kind} ${inside(kind, within)} and p.embed_model = ${model} and (p.embedding <=> ${v}::vector) <= ${floor}
       order by distance, p.id
       limit ${limit}`);
    return rows.map((r) => ({ ...r, distance: Number(r.distance) }));
  }

  async blockTitles(blocks: ReadonlyArray<{ slug: string; block: string }>): Promise<Map<string, string>> {
    if (!blocks.length) return new Map();
    // Read from the live version's own document, so it is the title a doctor sees in the note now. The pairs travel
    // as one json parameter; only the notes named are opened.
    const rows = await this.leg<{ slug: string; block: string; title: string }>(TITLES_TIMEOUT, 'titles', sql`
      select w.slug, w.block, x.title
        from jsonb_to_recordset(${JSON.stringify(blocks)}::jsonb) as w(slug text, block text)
        join content.topics t on t.slug = w.slug
        join content.topic_versions v on v.id = t.live_version_id
        cross join lateral (select b->>'title' as title from jsonb_array_elements(v.document->'blocks') b where b->>'id' = w.block limit 1) x
       where x.title is not null and x.title <> ''`, TITLES_QUEUE_MS);
    return new Map(rows.map((r) => [blockKey(r.slug, r.block), r.title]));
  }

  /** One leg in its own transaction under its own statement timeout; any failure becomes SearchLegFailed. */
  private readonly slots = new Slots(LEGS_IN_FLIGHT);

  private async leg<T extends object>(timeout: string, name: string, q: SQL, queueMs = LEG_QUEUE_MS): Promise<T[]> {
    if (!(await this.slots.take(queueMs))) {
      log.warn('SEARCH_LEG_FAILED', 'a search leg waited too long for a slot; its section is unavailable', { leg: name, pgCode: 'queue' });
      throw new SearchLegFailed(name);
    }
    try {
      return await this.handle.db.transaction(async (tx) => {
        await tx.execute(sql.raw(`set local statement_timeout = '${timeout}'`));
        return (await tx.execute(q)) as unknown as T[];
      });
    } catch (e) {
      // The Postgres code only (57014: the leg's time ran out): a driver's message carries the SQL and the doctor's words.
      log.warn('SEARCH_LEG_FAILED', 'a search leg failed; its section is unavailable', { leg: name, pgCode: pgCode(e) });
      throw new SearchLegFailed(name);
    } finally {
      this.slots.give();
    }
  }
}

/** A counting semaphore whose waiters give up after a while. */
class Slots {
  private free: number;
  private readonly waiting: Array<() => void> = [];

  constructor(n: number) {
    this.free = n;
  }

  take(waitMs: number): Promise<boolean> {
    if (this.free > 0) {
      this.free--;
      return Promise.resolve(true);
    }
    return new Promise((resolve) => {
      const go = () => {
        clearTimeout(timer);
        resolve(true);
      };
      const timer = setTimeout(() => {
        const i = this.waiting.indexOf(go);
        if (i !== -1) this.waiting.splice(i, 1);
        resolve(false);
      }, waitMs);
      this.waiting.push(go);
    });
  }

  give(): void {
    const next = this.waiting.shift();
    if (next) next();
    else this.free++;
  }
}
