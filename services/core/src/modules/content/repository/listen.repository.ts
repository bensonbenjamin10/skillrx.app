import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import type { ListenVoice } from '@skillrx/contracts';
import type { DbHandle } from '@skillrx/db';
import { listenRecordings, listenScripts } from '@skillrx/db/schema/content';
import { and, eq, inArray, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import { LOCKS } from '../../../platform/locks';
import type { StoredListenScript } from '../domain/listen-recordings';
import type { RecordingFacts } from '../domain/listen-manifest';
import type { Tx } from './audit.repository';
import type { ClaimedRow, Finished, ListenStore, LiveScript, NoteCounts, QueuedVoice, ScriptWrite, Unscripted } from './listen';

/** Lock 1203 (platform/locks.ts): key 1 the claim and its budget check, key 2 the script write and queueing. */
const CLAIM = sql`select pg_advisory_xact_lock(${LOCKS.contentListen}, 1)`;
const WRITE = sql`select pg_advisory_xact_lock(${LOCKS.contentListen}, 2)`;
/** Failed builds of one version before it waits for `record_listen` (server plan v2 M9). */
const BUILD_TRIES = 3;
const TOO_LONG = 'LISTEN_SECTION_TOO_LONG';

type Row = Record<string, unknown>;
const rowsOf = async (q: Promise<unknown>): Promise<Row[]> => (await q) as Row[];
/** A time as a parameter of raw SQL (the driver takes it as text). */
const ts = (d: Date) => sql`${d.toISOString()}::timestamptz`;
const dayStart = (now: Date) => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

/** Inserts a voice's rows for a version (a key already there keeps its row; a lower priority wins), in note order. */
async function insertRows(tx: Tx, q: QueuedVoice, priority: number, now: Date): Promise<void> {
  const values = q.rows.map((r, i) => {
    const tooLong = r.inputChars > q.maxChars;
    return {
      key: r.key,
      kind: r.kind,
      voice: q.voice,
      voiceKey: q.key,
      input: r.input,
      inputChars: r.inputChars,
      status: tooLong ? 'failed' : 'pending',
      lastError: tooLong ? TOO_LONG : null,
      priority,
      nextTryAt: now,
      // Created a millisecond apart, so the claim's age order is the note's order (phrases, sections, questions).
      createdAt: new Date(now.getTime() + i),
    };
  });
  for (let i = 0; i < values.length; i += 500)
    await tx
      .insert(listenRecordings)
      .values(values.slice(i, i + 500))
      .onConflictDoUpdate({ target: listenRecordings.key, set: { priority: sql`least(${listenRecordings.priority}, excluded.priority)` } });
}

@Injectable()
export class DrizzleListenStore implements ListenStore {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async unscripted(limit: number): Promise<Unscripted[]> {
    const rows = await rowsOf(
      this.handle.db.execute(sql`
        select t.id as topic_id, v.id as version_id, t.slug, v.signed_off_at,
               exists (select 1 from content.listen_scripts o where o.topic_id = t.id and o.version_id <> v.id and o.script is not null) as republish
          from content.topics t
          join content.topic_versions v on v.id = t.live_version_id
          left join content.listen_scripts s on s.version_id = v.id
         where v.signed_off_at is not null and (s.version_id is null or (s.script is null and s.failures < ${BUILD_TRIES}))
         order by v.signed_off_at desc, t.slug
         limit ${limit}`),
    );
    return rows.map((r) => ({ topicId: String(r.topic_id), versionId: String(r.version_id), slug: String(r.slug), signedOffAt: new Date(r.signed_off_at as string), republish: r.republish === true }));
  }

  async writeScript(w: ScriptWrite, now: Date): Promise<boolean> {
    return this.handle.db.transaction(async (tx) => {
      await tx.execute(WRITE);
      const [had] = await tx.select({ built: sql<boolean>`${listenScripts.script} is not null` }).from(listenScripts).where(eq(listenScripts.versionId, w.versionId));
      if (had?.built) return false;
      const keys = w.voice?.rows.map((r) => r.key) ?? [];
      const row = { rulesVersion: w.rulesVersion, lexiconHash: w.lexiconHash, script: w.script, chars: w.chars, failedCode: null, voiceKey: w.voice?.key ?? null, keys, builtAt: now };
      if (had) await tx.update(listenScripts).set(row).where(eq(listenScripts.versionId, w.versionId));
      else await tx.insert(listenScripts).values({ versionId: w.versionId, topicId: w.topicId, ...row });
      if (w.voice) {
        await insertRows(tx, w.voice, w.priority, now);
        if (!keys.length) return true;
        // A version new to Listen gives its failed rows one more try (v2 L3); a file too long would only fail again.
        await tx
          .update(listenRecordings)
          .set({ status: 'pending', attempts: 0, nextTryAt: now, lastError: null, lastErrorItem: null })
          .where(and(inArray(listenRecordings.key, keys), eq(listenRecordings.status, 'failed'), sql`${listenRecordings.lastError} is distinct from ${TOO_LONG}`));
      }
      return true;
    });
  }

  async scriptFailed(f: { topicId: string; versionId: string; rulesVersion: number; lexiconHash: string; code: string }, now: Date): Promise<void> {
    await this.handle.db
      .insert(listenScripts)
      .values({ versionId: f.versionId, topicId: f.topicId, rulesVersion: f.rulesVersion, lexiconHash: f.lexiconHash, script: null, failedCode: f.code, failures: 1, builtAt: now })
      .onConflictDoUpdate({
        target: listenScripts.versionId,
        set: { failedCode: f.code, failures: sql`least(${listenScripts.failures} + 1, 32000)`, builtAt: now },
        setWhere: sql`${listenScripts.script} is null`,
      });
  }

  async unqueued(voiceKey: string, limit: number): Promise<Array<{ versionId: string; script: StoredListenScript }>> {
    const rows = await rowsOf(
      this.handle.db.execute(sql`
        select s.version_id, s.script from content.listen_scripts s join content.topics t on t.live_version_id = s.version_id
         where s.script is not null and s.voice_key is distinct from ${voiceKey}
         order by s.built_at desc limit ${limit}`),
    );
    return rows.map((r) => ({ versionId: String(r.version_id), script: r.script as StoredListenScript }));
  }

  async queue(versionId: string, q: QueuedVoice, priority: number, now: Date): Promise<void> {
    await this.handle.db.transaction(async (tx) => {
      await tx.execute(WRITE);
      await insertRows(tx, q, priority, now);
      await tx.update(listenScripts).set({ voiceKey: q.key, keys: q.rows.map((r) => r.key) }).where(eq(listenScripts.versionId, versionId));
    });
  }

  async claim(voice: ListenVoice, budget: number, leaseMs: number, now: Date): Promise<ClaimedRow | 'budget' | null> {
    return this.handle.db.transaction(async (tx) => {
      await tx.execute(CLAIM);
      const [cand] = await rowsOf(
        tx.execute(sql`
          select key, input_chars from content.listen_recordings
           where voice = ${voice} and ((status = 'pending' and next_try_at <= ${ts(now)}) or (status = 'recording' and claimed_until < ${ts(now)}))
           order by priority, created_at, key
           limit 1 for update skip locked`),
      );
      if (!cand) return null;
      const [spent] = await rowsOf(
        tx.execute(sql`
          select coalesce(sum(chars_billed) filter (where recorded_at >= ${ts(dayStart(now))}), 0)::bigint
               + coalesce(sum(input_chars) filter (where status = 'recording' and claimed_until >= ${ts(now)} and key <> ${cand.key as string}), 0)::bigint as n
            from content.listen_recordings where voice = ${voice}`),
      );
      if (Number(spent!.n) + Number(cand.input_chars) > budget) return 'budget';
      const token = randomUUID();
      const [row] = await rowsOf(
        tx.execute(sql`
          update content.listen_recordings
             set status = 'recording', claimed_until = ${ts(new Date(now.getTime() + leaseMs))}, lease_token = ${token}, attempts = attempts + 1
           where key = ${cand.key as string}
       returning key, kind, voice, voice_key, input, attempts`),
      );
      return { key: String(row!.key), kind: row!.kind as ClaimedRow['kind'], voice: row!.voice as ListenVoice, voiceKey: String(row!.voice_key), input: row!.input as ClaimedRow['input'], attempts: Number(row!.attempts), leaseToken: token };
    });
  }

  async finish(key: string, leaseToken: string, d: Finished, now: Date): Promise<boolean> {
    const done = await this.handle.db
      .update(listenRecordings)
      .set({ status: 'ready', objectKey: d.objectKey, bytes: d.bytes, durationMs: d.durationMs, timings: d.timings, charsBilled: d.charsBilled, recordedAt: now, claimedUntil: null, leaseToken: null, lastError: null, lastErrorItem: null })
      .where(this.held(key, leaseToken))
      .returning({ key: listenRecordings.key });
    return done.length === 1;
  }

  async fail(key: string, leaseToken: string, code: string, item: string | null, retryAt: Date | null): Promise<boolean> {
    const done = await this.handle.db
      .update(listenRecordings)
      .set({ status: retryAt ? 'pending' : 'failed', ...(retryAt ? { nextTryAt: retryAt } : {}), lastError: code, lastErrorItem: item, claimedUntil: null, leaseToken: null })
      .where(this.held(key, leaseToken))
      .returning({ key: listenRecordings.key });
    return done.length === 1;
  }

  async release(key: string, leaseToken: string): Promise<void> {
    await this.handle.db
      .update(listenRecordings)
      .set({ status: 'pending', attempts: sql`greatest(${listenRecordings.attempts} - 1, 0)`, claimedUntil: null, leaseToken: null })
      .where(this.held(key, leaseToken));
  }

  private held(key: string, leaseToken: string) {
    return and(eq(listenRecordings.key, key), eq(listenRecordings.status, 'recording'), eq(listenRecordings.leaseToken, leaseToken));
  }

  async spentToday(voice: ListenVoice, now: Date): Promise<number> {
    const [r] = await rowsOf(this.handle.db.execute(sql`select coalesce(sum(chars_billed), 0)::bigint as n from content.listen_recordings where voice = ${voice} and recorded_at >= ${ts(dayStart(now))}`));
    return Number(r?.n ?? 0);
  }

  async liveScript(slug: string): Promise<LiveScript | null> {
    const [r] = await rowsOf(
      this.handle.db.execute(sql`
        select t.slug, v.version, v.id as version_id, s.lexicon_hash, s.script
          from content.topics t join content.topic_versions v on v.id = t.live_version_id
          left join content.listen_scripts s on s.version_id = v.id
         where t.slug = ${slug} and v.signed_off_at is not null`),
    );
    if (!r) return null;
    return { slug: String(r.slug), version: Number(r.version), versionId: String(r.version_id), lexiconHash: String(r.lexicon_hash ?? ''), script: (r.script as StoredListenScript | null) ?? null };
  }

  async recordings(keys: readonly string[]): Promise<Map<string, RecordingFacts>> {
    if (!keys.length) return new Map();
    const rows = await this.handle.db
      .select({ key: listenRecordings.key, status: listenRecordings.status, bytes: listenRecordings.bytes, durationMs: listenRecordings.durationMs, timings: listenRecordings.timings })
      .from(listenRecordings)
      .where(inArray(listenRecordings.key, [...keys]));
    return new Map(rows.map((r) => [r.key, { status: r.status as RecordingFacts['status'], bytes: r.bytes, durationMs: r.durationMs, timings: r.timings as RecordingFacts['timings'] }]));
  }

  async status(slug: string | null, now: Date): Promise<NoteCounts[]> {
    const one = slug ? sql`t.slug = ${slug}` : sql`true`;
    const rows = await rowsOf(
      this.handle.db.execute(sql`
        select t.slug, v.version, coalesce(v.document->'topic'->>'title', t.slug) as title,
               s.version_id is not null as has_row, s.script is not null as built, s.failed_code, coalesce(s.chars, 0) as chars, s.voice_key,
               count(r.key) filter (where r.status = 'ready')::int as ready,
               count(r.key) filter (where r.status = 'recording' and r.claimed_until >= ${ts(now)})::int as recording,
               count(r.key) filter (where r.status = 'pending')::int as pending,
               count(r.key) filter (where r.status = 'failed')::int as failed,
               count(r.key) filter (where r.status = 'recording' and r.claimed_until < ${ts(now)})::int as stale,
               coalesce((select json_agg(json_build_object('code', e.code, 'rows', e.n) order by e.n desc)
                           from (select r2.last_error as code, count(*)::int as n from content.listen_recordings r2
                                  where r2.key = any(s.keys) and r2.last_error is not null and r2.status <> 'ready' group by r2.last_error) e), '[]'::json) as errors
          from content.topics t
          join content.topic_versions v on v.id = t.live_version_id
          left join content.listen_scripts s on s.version_id = v.id
          left join content.listen_recordings r on r.key = any(s.keys)
         where ${one} and v.signed_off_at is not null
         group by t.slug, v.version, v.document, s.version_id, s.script, s.failed_code, s.chars, s.voice_key, s.keys
         order by t.slug`),
    );
    return rows.map((r) => ({
      slug: String(r.slug),
      title: String(r.title),
      version: Number(r.version),
      script: r.built ? 'built' : r.has_row ? 'failed' : 'waiting',
      scriptError: r.built ? null : ((r.failed_code as string | null) ?? null),
      chars: Number(r.chars),
      queuedFor: (r.voice_key as string | null) ?? null,
      ready: Number(r.ready),
      recording: Number(r.recording),
      pending: Number(r.pending),
      failed: Number(r.failed),
      stale: Number(r.stale),
      errors: r.errors as NoteCounts['errors'],
    }));
  }

  async reset(slug: string, failedOnly: boolean, now: Date): Promise<number | null> {
    return this.handle.db.transaction(async (tx) => {
      const [live] = await rowsOf(tx.execute(sql`select v.id as version_id, s.keys from content.topics t join content.topic_versions v on v.id = t.live_version_id left join content.listen_scripts s on s.version_id = v.id where t.slug = ${slug} and v.signed_off_at is not null`));
      if (!live) return null;
      await tx.update(listenScripts).set({ failures: 0 }).where(and(eq(listenScripts.versionId, String(live.version_id)), sql`${listenScripts.script} is null`));
      const keys = (live.keys as string[] | null) ?? [];
      if (!keys.length) return 0;
      const which = failedOnly
        ? sql`(${listenRecordings.status} = 'failed' or (${listenRecordings.status} = 'recording' and ${listenRecordings.claimedUntil} < ${ts(now)}))`
        : sql`(${listenRecordings.status} <> 'recording' or ${listenRecordings.claimedUntil} < ${ts(now)})`;
      const done = await tx
        .update(listenRecordings)
        .set({ status: 'pending', attempts: 0, nextTryAt: now, lastError: null, lastErrorItem: null, claimedUntil: null, leaseToken: null })
        .where(and(inArray(listenRecordings.key, keys), which))
        .returning({ key: listenRecordings.key });
      return done.length;
    });
  }

  async sweep(now: Date): Promise<string[]> {
    // Kept: each topic's live version, or, for a withdrawn topic, its last published one. A row made in the last day is
    // left alone (its script may be committing now), and so is a row under a lease.
    const rows = await rowsOf(
      this.handle.db.execute(sql`
        with kept as (
          select t.live_version_id as version_id from content.topics t where t.live_version_id is not null
          union all
          select (select v.id from content.topic_versions v where v.topic_id = t.id and v.status = 'published' order by v.version desc limit 1)
            from content.topics t where t.live_version_id is null
        ), used as (select distinct unnest(s.keys) as key from content.listen_scripts s join kept k on k.version_id = s.version_id)
        delete from content.listen_recordings r
         where not exists (select 1 from used u where u.key = r.key)
           and not (r.status = 'recording' and r.claimed_until >= ${ts(now)})
           and r.created_at < ${ts(new Date(now.getTime() - 86_400_000))}
     returning r.object_key`),
    );
    return rows.flatMap((r) => (typeof r.object_key === 'string' ? [r.object_key] : []));
  }
}
