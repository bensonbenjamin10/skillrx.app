import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { type SQL, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import { log } from '../../../platform/log';
import { type KeywordQuery, type KeywordRow, type MeaningRow, type PassageHit, type QuickRow, SearchLegFailed, type SearchReads, type SearchScope } from './search-reads';

/** Each leg's own limit (plan M10): a slow leg loses its section, never the whole search. */
const KEYWORD_TIMEOUT = '1500ms';
const MEANING_TIMEOUT = '2500ms';

const passageColumns = sql`
  t.id::text || ':' || p.kind || ':' || p.anchor_id as "key", t.slug as "topicSlug", p.title as "topicTitle",
  c.number as "chapterNumber", c.title as "chapterTitle", p.kind, p.anchor_id as "anchorId", p.part,
  p.block_type as "blockType", p.section, p.text, p.page_from as "pageFrom", b.short_label as "bookShortLabel"`;

/** Live versions only, the doctor's specialty's books, their depth: the scope comes before any ranking. */
const scoped = (s: SearchScope) => sql`
  from content.search_passages p
  join content.topics t on t.id = p.topic_id and t.live_version_id = p.version_id
  join content.books b on b.id = p.book_id and b.specialty_id = ${s.specialtyId}
  join content.chapters c on c.id = t.chapter_id
  where ${s.segment ? sql`(p.segments is null or ${s.segment} = any(p.segments))` : sql`true`}`;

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
       group by b.id order by live desc, b.slug limit 1`)) as unknown as Array<{ title: string; edition: string; live: number }>;
    const b = rows[0];
    return b && Number(b.live) > 0 ? `${b.title} ${b.edition}` : null;
  }

  async quick(scope: SearchScope, contains: string, limit: number): Promise<QuickRow[]> {
    const pattern = like(contains);
    return this.leg(KEYWORD_TIMEOUT, 'quick', sql`
      (select distinct on (t.id) 'topic' as kind, t.slug as "topicSlug", p.title as "topicTitle", c.number as "chapterNumber",
              c.title as "chapterTitle", null::text as "anchorId", p.title
         ${scoped(scope)} and p.title ilike ${pattern}
        order by t.id limit ${limit})
      union all
      (select 'heading', t.slug, p.title, c.number, c.title, p.anchor_id, p.text
         ${scoped(scope)} and p.kind = 'block' and p.block_type = 'heading' and p.text ilike ${pattern}
        order by p.created_at limit ${limit})`);
  }

  async keyword(scope: SearchScope, kind: 'block' | 'question', q: KeywordQuery, limit: number): Promise<KeywordRow[]> {
    const a = sql`to_tsquery('simple', ${q.all})`;
    const stems = sql`websearch_to_tsquery('english', ${q.raw})`;
    const any = sql`to_tsquery('english', ${q.any})`;
    const rows = await this.leg<KeywordRow & { rank: string | number }>(KEYWORD_TIMEOUT, 'keyword', sql`
      select ${passageColumns},
             (p.tsv @@ ${a} or (numnode(${stems}) > 0 and p.tsv @@ ${stems})) as strong,
             ts_rank_cd(p.tsv, ${a} || ${any}) as rank
        ${scoped(scope)} and p.kind = ${kind} and p.tsv @@ (${a} || ${any})
       order by strong desc, rank desc, p.id
       limit ${limit}`);
    return rows.map((r) => ({ ...r, rank: Number(r.rank) }));
  }

  async meaning(scope: SearchScope, kind: 'block' | 'question', vector: readonly number[], model: string, floor: number, limit: number): Promise<MeaningRow[]> {
    const v = `[${vector.join(',')}]`;
    const rows = await this.leg<MeaningRow & { distance: string | number }>(MEANING_TIMEOUT, 'meaning', sql`
      select ${passageColumns}, (p.embedding <=> ${v}::vector) as distance
        ${scoped(scope)} and p.kind = ${kind} and p.embed_model = ${model} and (p.embedding <=> ${v}::vector) <= ${floor}
       order by distance, p.id
       limit ${limit}`);
    return rows.map((r) => ({ ...r, distance: Number(r.distance) }));
  }

  /** One leg in its own transaction under its own statement timeout; any failure becomes SearchLegFailed. */
  private async leg<T extends PassageHit | QuickRow>(timeout: string, name: string, q: SQL): Promise<T[]> {
    try {
      return await this.handle.db.transaction(async (tx) => {
        await tx.execute(sql.raw(`set local statement_timeout = '${timeout}'`));
        return (await tx.execute(q)) as unknown as T[];
      });
    } catch (e) {
      log.warn('SEARCH_LEG_FAILED', 'a search leg failed; its section is unavailable', { leg: name, message: e instanceof Error ? e.message.slice(0, 200) : 'unknown' });
      throw new SearchLegFailed(name);
    }
  }
}
