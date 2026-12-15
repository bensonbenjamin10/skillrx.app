import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import type { ListenVoice } from '@skillrx/contracts';
import type { DbHandle } from '@skillrx/db';
import { listenRecordings, listenScripts, listenSpend } from '@skillrx/db/schema/content';
import { and, eq, inArray, isNotNull, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import { LOCKS } from '../../../platform/locks';
import type { StoredListenScript } from '../domain/listen-recordings';
import type { RecordingFacts } from '../domain/listen-manifest';
import type { Tx } from './audit.repository';
import { type BuildStamp, type ClaimedRow, type Finished, type FinishResult, LISTEN_MAX_ATTEMPTS, type ListenStore, type LiveScript, type NoteCounts, type QueuedVoice, type ScriptWrite, type Unscripted } from './listen';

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
const DAY_MS = 86_400_000;
/** A stored script's stamp is older than `b` (a row comparison: rules, then recording, then lexicon version). */
const older = (b: BuildStamp, s = sql`s`) =>
  sql`(${s}.rules_version, ${s}.recording_version, ${s}.lexicon_version) < (${b.rulesVersion}::smallint, ${b.recordingVersion}::smallint, ${b.lexiconVersion}::smallint)`;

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

  async unscripted(limit: number, stamp: BuildStamp): Promise<Unscripted[]> {
    // Unbuilt first (newest sign-off first); then built scripts under an older stamp (review H1), each with three tries.
    // A failed build waits after three, until record_listen or a newer stamp.
    const rows = await rowsOf(
      this.handle.db.execute(sql`
        select t.id as topic_id, v.id as version_id, t.slug, v.signed_off_at, s.script is not null as stale,
               exists (select 1 from content.listen_scripts o where o.topic_id = t.id and o.version_id <> v.id and o.script is not null) as republish
          from content.topics t
          join content.topic_versions v on v.id = t.live_version_id
          left join content.listen_scripts s on s.version_id = v.id
         where v.signed_off_at is not null
           and (s.version_id is null
                or (s.script is null and (s.failures < ${BUILD_TRIES} or ${older(stamp)}))
                or (s.script is not null and s.failures < ${BUILD_TRIES} and ${older(stamp)}))
         order by s.script is not null, v.signed_off_at desc, t.slug
         limit ${limit}`),
    );
    return rows.map((r) => ({ topicId: String(r.topic_id), versionId: String(r.version_id), slug: String(r.slug), signedOffAt: new Date(r.signed_off_at as string), republish: r.republish === true, stale: r.stale === true }));
  }

  async writeScript(w: ScriptWrite, now: Date): Promise<boolean> {
    return this.handle.db.transaction(async (tx) => {
      await tx.execute(WRITE);
      const [had] = await rowsOf(tx.execute(sql`select s.script is not null as built, ${older(w.stamp)} as older from content.listen_scripts s where s.version_id = ${w.versionId}`));
      if (had?.built && !had.older) return false;
      const keys = w.voice?.rows.map((r) => r.key) ?? [];
      const row = { ...w.stamp, lexiconHash: w.lexiconHash, script: w.script, chars: w.chars, failedCode: null, failures: 0, voiceKey: w.voice?.key ?? null, keys, builtAt: now };
      if (had) await tx.update(listenScripts).set(row).where(eq(listenScripts.versionId, w.versionId));
      else await tx.insert(listenScripts).values({ versionId: w.versionId, topicId: w.topicId, ...row });
      if (w.voice) {
        await insertRows(tx, w.voice, w.priority, now);
        if (!keys.length || had?.built) return true;
        // A version new to Listen gives its failed rows one more try (v2 L3); a file too long would only fail again.
        await tx
          .update(listenRecordings)
          .set({ status: 'pending', attempts: 0, nextTryAt: now, lastError: null, lastErrorItem: null })
          .where(and(inArray(listenRecordings.key, keys), eq(listenRecordings.status, 'failed'), sql`${listenRecordings.lastError} is distinct from ${TOO_LONG}`));
      }
      return true;
    });
  }

  async scriptFailed(f: { topicId: string; versionId: string; stamp: BuildStamp; lexiconHash: string; code: string }, now: Date): Promise<void> {
    // An unbuilt row takes the new stamp (a newer stamp starts its count again); a stale built script keeps its own stamp
    // and script, so it serves until a rebuild succeeds, and counts the failure.
    const st = sql`ls`;
    const unbuilt = sql`${st}.script is null`;
    const keep = (col: string) => sql`case when ${unbuilt} then excluded.${sql.raw(col)} else ${st}.${sql.raw(col)} end`;
    await this.handle.db.execute(sql`
      insert into content.listen_scripts as ls (version_id, topic_id, rules_version, recording_version, lexicon_version, lexicon_hash, script, failed_code, failures, built_at)
      values (${f.versionId}, ${f.topicId}, ${f.stamp.rulesVersion}, ${f.stamp.recordingVersion}, ${f.stamp.lexiconVersion}, ${f.lexiconHash}, null, ${f.code}, 1, ${ts(now)})
      on conflict (version_id) do update set
        failed_code = excluded.failed_code,
        failures = case when ${unbuilt} and ${older(f.stamp, st)} then 1 else least(${st}.failures + 1, 32000) end,
        rules_version = ${keep('rules_version')}, recording_version = ${keep('recording_version')}, lexicon_version = ${keep('lexicon_version')},
        lexicon_hash = ${keep('lexicon_hash')}, built_at = ${keep('built_at')}
      where ${unbuilt} or ${older(f.stamp, st)}`);
  }

  async unqueued(voiceKey: string, limit: number): Promise<Array<{ versionId: string; script: StoredListenScript }>> {
    const rows = await rowsOf(
      this.handle.db.execute(sql`
        select s.version_id, s.script from content.listen_scripts s join content.topics t on t.live_version_id = s.version_id
         where s.script is not null
           and (s.voice_key is distinct from ${voiceKey}
                or exists (select 1 from unnest(s.keys) k where not exists (select 1 from content.listen_recordings r where r.key = k)))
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
      // A row whose process died mid-call never reports a failure: its lapsed lease counts as a try (review M3).
      await tx.execute(sql`
        update content.listen_recordings
           set status = 'failed', last_error = 'LISTEN_LEASE_EXPIRED', last_error_item = null, claimed_until = null, lease_token = null
         where voice = ${voice} and status = 'recording' and claimed_until < ${ts(now)} and attempts >= ${LISTEN_MAX_ATTEMPTS}`);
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
          select (select coalesce(sum(chars), 0) from content.listen_spend where voice = ${voice} and at >= ${ts(dayStart(now))})::bigint
               + (select coalesce(sum(input_chars), 0) from content.listen_recordings
                   where voice = ${voice} and status = 'recording' and claimed_until >= ${ts(now)} and key <> ${cand.key as string})::bigint as n`),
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

  async holds(key: string, leaseToken: string, now: Date): Promise<boolean> {
    const [r] = await this.handle.db
      .select({ key: listenRecordings.key })
      .from(listenRecordings)
      .where(and(this.held(key, leaseToken), sql`${listenRecordings.claimedUntil} >= ${ts(now)}`));
    return r !== undefined;
  }

  async spend(s: { voice: ListenVoice; key: string; chunkKey: string; chars: number }, now: Date): Promise<void> {
    await this.handle.db.insert(listenSpend).values({ voice: s.voice, key: s.key, chunkKey: s.chunkKey, chars: s.chars, at: now });
  }

  async finish(key: string, leaseToken: string, d: Finished, now: Date): Promise<FinishResult> {
    const [r] = await rowsOf(
      this.handle.db.execute(sql`
        with old as (select key, object_key from content.listen_recordings where key = ${key} and status = 'recording' and lease_token = ${leaseToken} for update)
        update content.listen_recordings r
           set status = 'ready', object_key = ${d.objectKey}, bytes = ${d.bytes}, duration_ms = ${d.durationMs}, timings = ${JSON.stringify(d.timings)}::jsonb,
               chars_billed = ${d.charsBilled}, recorded_at = ${ts(now)}, claimed_until = null, lease_token = null, last_error = null, last_error_item = null
          from old where r.key = old.key
     returning old.object_key as replaced`),
    );
    if (!r) return { won: false, replaced: null };
    const replaced = typeof r.replaced === 'string' && r.replaced !== d.objectKey ? r.replaced : null;
    return { won: true, replaced };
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
    const [r] = await rowsOf(this.handle.db.execute(sql`select coalesce(sum(chars), 0)::bigint as n from content.listen_spend where voice = ${voice} and at >= ${ts(dayStart(now))}`));
    return Number(r?.n ?? 0);
  }

  async liveScript(slug: string): Promise<LiveScript | null> {
    const [r] = await rowsOf(
      this.handle.db.execute(sql`
        select t.slug, v.version, v.id as version_id, v.document->'topic'->>'title' as title, s.lexicon_hash, s.script
          from content.topics t join content.topic_versions v on v.id = t.live_version_id
          left join content.listen_scripts s on s.version_id = v.id
         where t.slug = ${slug} and v.signed_off_at is not null`),
    );
    if (!r) return null;
    return { slug: String(r.slug), version: Number(r.version), versionId: String(r.version_id), title: String(r.title ?? ''), lexiconHash: String(r.lexicon_hash ?? ''), script: (r.script as StoredListenScript | null) ?? null };
  }

  async recordings(keys: readonly string[]): Promise<Map<string, RecordingFacts>> {
    if (!keys.length) return new Map();
    const rows = await this.handle.db
      .select({ key: listenRecordings.key, status: listenRecordings.status, bytes: listenRecordings.bytes, durationMs: listenRecordings.durationMs, timings: listenRecordings.timings })
      .from(listenRecordings)
      .where(inArray(listenRecordings.key, [...keys]));
    return new Map(rows.map((r) => [r.key, { status: r.status as RecordingFacts['status'], bytes: r.bytes, durationMs: r.durationMs, timings: r.timings as RecordingFacts['timings'] }]));
  }

  async readyFile(key: string): Promise<string | null> {
    const [r] = await this.handle.db
      .select({ objectKey: listenRecordings.objectKey })
      .from(listenRecordings)
      .where(and(eq(listenRecordings.key, key), eq(listenRecordings.status, 'ready')));
    return r?.objectKey ?? null;
  }

  async latestReadyFile(): Promise<string | null> {
    const [r] = await this.handle.db
      .select({ objectKey: listenRecordings.objectKey })
      .from(listenRecordings)
      .where(and(eq(listenRecordings.status, 'ready'), isNotNull(listenRecordings.objectKey)))
      .orderBy(sql`${listenRecordings.recordedAt} desc nulls last`)
      .limit(1);
    return r?.objectKey ?? null;
  }

  async status(slug: string | null, now: Date): Promise<NoteCounts[]> {
    const one = slug ? sql`t.slug = ${slug}` : sql`true`;
    const rows = await rowsOf(
      this.handle.db.execute(sql`
        select t.slug, v.version, coalesce(v.document->'topic'->>'title', t.slug) as title,
               s.version_id is not null as has_row, s.script is not null as built, s.failed_code, coalesce(s.chars, 0) as chars, s.voice_key,
               count(r.key) filter (where r.status = 'ready')::int as ready,
               count(r.key) filter (where r.status = 'recording' and r.claimed_until >= ${ts(now)})::int as recording,
               -- A planned file with no row (deleted under it) is pending: the next tick queues it again.
               (count(r.key) filter (where r.status = 'pending') + coalesce(cardinality(s.keys), 0) - count(r.key))::int as pending,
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
      await tx.update(listenScripts).set({ failures: 0 }).where(eq(listenScripts.versionId, String(live.version_id)));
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

  async sweep(now: Date): Promise<{ rows: number; objects: string[] }> {
    return this.handle.db.transaction(async (tx) => {
      // Lock 1203/2, as the script write and queueing take it: a row a new version reuses is never deleted under it.
      await tx.execute(WRITE);
      // Kept, per topic: its live version; its latest version with queued files (a live version not yet scripted keeps
      // its predecessor's); and, withdrawn, its last published one. A row made in the last day is left alone, and so is
      // a row under a lease.
      const rows = await rowsOf(
        tx.execute(sql`
          with kept as (
            select t.live_version_id as version_id from content.topics t where t.live_version_id is not null
            union all
            select (select v.id from content.topic_versions v where v.topic_id = t.id and v.status = 'published' order by v.version desc limit 1)
              from content.topics t where t.live_version_id is null
            union all
            select (select s.version_id from content.listen_scripts s join content.topic_versions v on v.id = s.version_id
                     where s.topic_id = t.id and cardinality(s.keys) > 0 order by v.version desc limit 1)
              from content.topics t
          ), used as (select distinct unnest(s.keys) as key from content.listen_scripts s join kept k on k.version_id = s.version_id)
          delete from content.listen_recordings r
           where not exists (select 1 from used u where u.key = r.key)
             and not (r.status = 'recording' and r.claimed_until >= ${ts(now)})
             and r.created_at < ${ts(new Date(now.getTime() - DAY_MS))}
       returning r.object_key`),
      );
      // Chunks a row left behind (it failed for good, or lost its lease): a day old and shared with no newer call. Spend
      // past 35 days is pruned (the budget reads today only).
      const chunks = await rowsOf(
        tx.execute(sql`
          select distinct o.chunk_key from content.listen_spend o
           where o.at < ${ts(new Date(now.getTime() - DAY_MS))}
             and not exists (select 1 from content.listen_spend n where n.chunk_key = o.chunk_key and n.at >= ${ts(new Date(now.getTime() - DAY_MS))})`),
      );
      await tx.delete(listenSpend).where(sql`${listenSpend.at} < ${ts(new Date(now.getTime() - 35 * DAY_MS))}`);
      const files = rows.flatMap((r) => (typeof r.object_key === 'string' ? [r.object_key] : []));
      return { rows: rows.length, objects: [...files, ...chunks.flatMap((c) => [`${String(c.chunk_key)}.mp3`, `${String(c.chunk_key)}.json`])] };
    });
  }
}
