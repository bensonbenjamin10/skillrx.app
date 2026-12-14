import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, describe, expect, it } from 'vitest';
import { LISTEN_BUILD_STAMP, ListenScriptService, sha256 } from '../src/modules/content/service/listen-script.service';
import { LOCKS } from '../src/platform/locks';
import { A, app, bucket, call, clock, doc, type Json, manifest, publish, recorder, rowsOf, settle, slug, tick, url, listenSuite } from './listen-harness';

const sql = postgres(url, { max: 1, onnotice: () => undefined });
listenSuite({ sql, migrate: () => runMigrations(url) });
afterAll(() => sql.end());

describe('Listen (R1-25 P2a) over time: the budget, rebuilt scripts, lapsed leases, and the sweep (PR 189 review)', () => {
  let firstKeys: Json[] = [];

  it('a note is published, recorded, then republished with one section changed', async () => {
    expect((await publish(doc())).status).toBe(200);
    await settle();
    firstKeys = await rowsOf();
    expect(firstKeys.length).toBeGreaterThan(4);
    expect(firstKeys.every((r) => r.status === 'ready')).toBe(true);
    expect((await publish(doc(slug, (d) => (d.blocks.find((b: Json) => b.id === 'b-cycle').content = [{ text: 'Write, then read twice, then check.' }])))).status).toBe(200);
    await settle();
    expect((await manifest()).m!.voices[0]!.state).toBe('ready');
  }, 60_000);

  it('every billed call is in the spend record the budget sums, a note recorded twice in one day included (M1)', async () => {
    // The dev voice bills nothing, so count the calls: each file recorded again adds its calls, none overwritten.
    const keys = (await rowsOf()).map((r) => r.key as string);
    const calls = async () => (await sql`select count(*)::int as n from content.listen_spend where key in ${sql(keys)}`)[0]!.n as number;
    const before = await calls();
    expect(before).toBeGreaterThanOrEqual(keys.length);
    expect(
      (
        await call('POST', `${A}/topics/${slug}/listen/record`, {
          failedOnly: false,
        })
      ).status,
    ).toBe(200);
    await settle();
    expect((await calls()) - before).toBeGreaterThanOrEqual(keys.length);
    const st = (await call('GET', `${A}/listen/status?topic=${slug}`)).json.voices[0];
    const today = (await sql`select coalesce(sum(chars), 0)::int as n from content.listen_spend where voice = 'standard' and at >= date_trunc('day', now() at time zone 'utc') at time zone 'utc'`)[0]!
      .n;
    expect(st.spentToday).toBe(today);
  }, 60_000);

  it('a script built under an older lexicon is rebuilt, and only the sections whose words changed are recorded again (H1)', async () => {
    const scripts = app.get(ListenScriptService);
    const real = scripts.build.bind(scripts);
    const versionOf = async () =>
      (await sql`select ls.lexicon_version, ls.rules_version from content.listen_scripts ls join content.topics t on t.live_version_id = ls.version_id where t.slug = ${slug}`)[0]!;
    const setLexicon = (v: number) => sql`update content.listen_scripts ls set lexicon_version = ${v} from content.topics t where t.live_version_id = ls.version_id and t.slug = ${slug}`;
    // A script built by NEWER code is never rebuilt by this one (no flip-flop in a rolling deploy).
    await setLexicon(LISTEN_BUILD_STAMP.lexiconVersion + 1);
    expect((await tick()).scripts).toBe(0);
    // The new lexicon says section 1 differently: only its files change.
    scripts.build = async (d) => {
      const built = await real(d);
      const s0 = built.sections[0]!;
      s0.variants = s0.variants.map((v) => ({
        ...v,
        hash: sha256(`${v.hash}:new lexicon`),
        items: v.items.map((i, n) => (n === 1 && 'spoken' in i ? { ...i, spoken: `${i.spoken} Said anew.` } : i)),
      }));
      return built;
    };
    try {
      await setLexicon(LISTEN_BUILD_STAMP.lexiconVersion - 1);
      const before = new Set((await rowsOf()).map((r) => r.key as string));
      recorder.timeBoxMs = 0;
      expect((await tick()).scripts).toBe(1);
      recorder.timeBoxMs = 4 * 60_000;
      expect(await versionOf()).toEqual({
        lexicon_version: LISTEN_BUILD_STAMP.lexiconVersion,
        rules_version: LISTEN_BUILD_STAMP.rulesVersion,
      });
      const now = await rowsOf();
      const fresh = now.filter((r) => !before.has(r.key));
      expect(fresh.map((r) => [r.kind, r.status, r.priority])).toEqual([['section', 'pending', 2]]);
      expect(now.filter((r) => before.has(r.key)).every((r) => r.status === 'ready')).toBe(true);
      await settle();
      expect((await manifest()).m!.voices[0]!.state).toBe('ready');
    } finally {
      scripts.build = real;
    }
  }, 60_000);

  it('a lapsed lease on a row already tried 8 times fails it, never claims it again (M3)', async () => {
    const [row] = await rowsOf();
    await sql`update content.listen_recordings set status = 'recording', attempts = 8, claimed_until = now() - interval '1 hour', lease_token = gen_random_uuid() where key = ${row!.key}`;
    await tick();
    expect((await sql`select status, attempts, last_error from content.listen_recordings where key = ${row!.key}`)[0]).toEqual({
      status: 'failed',
      attempts: 8,
      last_error: 'LISTEN_LEASE_EXPIRED',
    });
    expect(
      (
        await call('POST', `${A}/topics/${slug}/listen/record`, {
          failedOnly: true,
        })
      ).json.reset,
    ).toBe(1);
    await settle();
    expect((await sql`select status from content.listen_recordings where key = ${row!.key}`)[0]!.status).toBe('ready');
  }, 60_000);

  it('a row deleted under a live note is pending in listen_status and queued again by the next tick (M4c)', async () => {
    const [row] = (await rowsOf()).filter((r) => r.kind === 'section');
    await sql`delete from content.listen_recordings where key = ${row!.key}`;
    const st = (await call('GET', `${A}/listen/status?topic=${slug}`)).json.notes[0];
    expect(st.pending).toBe(1);
    await settle();
    expect((await sql`select status from content.listen_recordings where key = ${row!.key}`)[0]!.status).toBe('ready');
    expect((await call('GET', `${A}/listen/status?topic=${slug}`)).json.notes[0]).toMatchObject({ pending: 0, failed: 0 });
  }, 60_000);

  it('the monthly sweep deletes files no live note uses, and keeps every live one; not a row a day old, nor one under a lease', async () => {
    const live = new Set((await rowsOf()).map((r) => r.key));
    const gone = firstKeys.filter((r) => !live.has(r.key));
    expect(gone.length).toBeGreaterThanOrEqual(2); // the two section 2 files of version 1 (and the section 1 file H1 replaced)
    const exists = async (key: string) => (await sql`select 1 from content.listen_recordings where key = ${key}`).length === 1;
    // A sweep today: every unused row was made in the last day, so it stays.
    await recorder.sweep(new Date(clock));
    for (const g of gone) expect(await exists(g.key)).toBe(true);
    // One unused row is under a lease: it stays too.
    const leased = gone[0]!;
    await sql`update content.listen_recordings set status = 'recording', claimed_until = now() + interval '30 days', lease_token = gen_random_uuid() where key = ${leased.key}`;
    const swept = await recorder.sweep(new Date(Date.now() + 2 * 86_400_000));
    expect(swept.rows).toBeGreaterThanOrEqual(gone.length - 1);
    expect(await exists(leased.key)).toBe(true);
    for (const g of gone.slice(1)) {
      expect(await exists(g.key)).toBe(false);
      expect(await bucket.get(g.object_key)).toBeNull();
    }
    for (const k of live) expect(await bucket.get((await sql`select object_key from content.listen_recordings where key = ${k}`)[0]!.object_key)).not.toBeNull();
    await sql`update content.listen_recordings set status = 'failed', claimed_until = null, lease_token = null where key = ${leased.key}`;
    await recorder.sweep(new Date(Date.now() + 2 * 86_400_000));
    expect(await exists(leased.key)).toBe(false);
  }, 60_000);

  it('the sweep waits for the script write’s lock, and keeps a live version’s predecessor’s files until its script is built (M4a, M4b)', async () => {
    const kept = (await rowsOf()).map((r) => r.key as string);
    const scripts = app.get(ListenScriptService);
    const real = scripts.build.bind(scripts);
    scripts.build = async () => {
      throw new Error('not built yet');
    };
    try {
      expect((await publish(doc(slug, (d) => (d.blocks.find((b: Json) => b.id === 'b-cycle').content = [{ text: 'A third version, not scripted yet.' }])))).status).toBe(200);
      await tick();
      expect((await rowsOf()).length).toBe(0); // the live version has no files queued
      // The sweep waits while the script write's lock is held (M4a).
      let done = false;
      let sweeping: Promise<unknown> = Promise.resolve();
      await sql.begin(async (t) => {
        await t`select pg_advisory_xact_lock(${LOCKS.contentListen}, 2)`;
        sweeping = recorder.sweep(new Date(Date.now() + 2 * 86_400_000)).then(() => (done = true));
        await new Promise((r) => setTimeout(r, 300));
        expect(done).toBe(false);
      });
      await sweeping;
      expect(done).toBe(true);
    } finally {
      scripts.build = real;
    }
    for (const k of kept) expect((await sql`select status from content.listen_recordings where key = ${k}`)[0]?.status).toBe('ready');
    expect((await call('POST', `${A}/topics/${slug}/listen/record`, {})).status).toBe(200);
    await settle();
    const m = (await manifest()).m!;
    expect([m.version, m.voices[0]!.state]).toEqual([3, 'ready']);
  }, 60_000);

  it('withdrawn, a note has no manifest, and its last published version keeps its files through a sweep', async () => {
    const kept = (await rowsOf()).map((r) => r.key as string);
    expect(
      (
        await call('POST', `${A}/topics/${slug}/withdraw`, {
          reason: 'Testing Listen.',
        })
      ).status,
    ).toBe(200);
    expect((await manifest()).status).toBe(404);
    await recorder.sweep(new Date(Date.now() + 2 * 86_400_000));
    for (const k of kept) expect((await sql`select 1 from content.listen_recordings where key = ${k}`).length).toBe(1);
  }, 60_000);
});
