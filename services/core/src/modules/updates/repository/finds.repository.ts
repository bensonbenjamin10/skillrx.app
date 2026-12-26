import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import type { EngineDay } from '@skillrx/contracts';
import type { DbHandle } from '@skillrx/db';
import { articles, catchUps, engineDays, finds } from '@skillrx/db/schema/updates';
import { and, desc, eq, gte, inArray, isNull, lt, ne, notExists, or, sql } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { DB } from '../../../platform/database.module';
import type { FoundItem, StoredFind } from '../domain/model';
import type { Finds } from './finds';

/** How often one document is chosen before it is left: an original that never opens, a model that never finishes. */
const TRIES_MAX = 3;
/** Still `chosen`: the run writing it was cut off, by a deploy and not by the document, so it gets more goes. */
const CUT_OFF_MAX = 8;

type Row = typeof finds.$inferSelect;
const toFind = (r: Row): StoredFind => ({
  id: r.id,
  specialtyId: r.specialtyId,
  sourceName: r.sourceName,
  url: r.url,
  textUrl: r.textUrl,
  title: r.title,
  snippet: r.snippet,
  publishedOn: r.publishedOn,
  india: r.india,
  state: r.state as StoredFind['state'],
  text: r.text,
});

@Injectable()
export class DrizzleFinds implements Finds {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async keep(specialtyId: string, items: readonly FoundItem[], now: Date): Promise<number> {
    if (!items.length) return 0;
    const rows = await this.handle.db
      .insert(finds)
      .values(items.map((i) => ({ ...i, specialtyId, foundAt: now })))
      .onConflictDoNothing()
      .returning({ id: finds.id });
    return rows.length;
  }

  async undecided(specialtyId: string, since: string, max: number): Promise<StoredFind[]> {
    const other = alias(finds, 'other');
    const taken = this.handle.db.select({ one: sql`1` }).from(other).where(and(eq(other.url, finds.url), ne(other.id, finds.id), inArray(other.state, ['written', 'planned'])));
    // Written already, though the run ended before it could say so.
    const drafted = this.handle.db.select({ one: sql`1` }).from(articles).where(eq(articles.findId, finds.id));
    const rows = await this.handle.db
      .select()
      .from(finds)
      .where(and(eq(finds.specialtyId, specialtyId), or(eq(finds.state, 'new'), and(eq(finds.state, 'failed'), lt(finds.tries, TRIES_MAX)), and(eq(finds.state, 'chosen'), lt(finds.tries, CUT_OFF_MAX))), gte(finds.publishedOn, since), notExists(taken), notExists(drafted)))
      .orderBy(desc(finds.publishedOn), desc(finds.foundAt))
      .limit(max);
    return rows.map(toFind);
  }

  /** Written up by no other specialty, nor taken to be; and with no draft of its own. */
  private free() {
    const other = alias(finds, 'other');
    const taken = this.handle.db.select({ one: sql`1` }).from(other).where(and(eq(other.url, finds.url), ne(other.id, finds.id), inArray(other.state, ['written', 'planned', 'chosen'])));
    return and(notExists(taken), this.undrafted());
  }

  private undrafted() {
    return notExists(this.handle.db.select({ one: sql`1` }).from(articles).where(eq(articles.findId, finds.id)));
  }

  async take(id: string, as: 'chosen' | 'planned', why: string): Promise<boolean> {
    // A morning goes on with one it had chosen when it was cut off; a catch-up never takes what a morning is writing.
    const from = as === 'chosen' ? ['new', 'failed', 'chosen'] : ['new', 'failed', 'skipped'];
    const rows = await this.handle.db
      .update(finds)
      .set({ state: as, why: why.slice(0, 500), ...(as === 'chosen' ? { tries: sql`${finds.tries} + 1` } : { caughtUp: true }) })
      .where(and(eq(finds.id, id), inArray(finds.state, from), this.free()))
      .returning({ id: finds.id });
    return rows.length > 0;
  }

  async pass(ids: readonly string[], why: string): Promise<void> {
    if (ids.length) await this.handle.db.update(finds).set({ state: 'skipped', why }).where(and(inArray(finds.id, [...ids]), inArray(finds.state, ['new', 'failed', 'chosen'])));
  }

  async pickable(specialtyId: string, urls: readonly string[]): Promise<StoredFind[]> {
    if (!urls.length) return [];
    // One passed over on its day may still be among the best of the year; one passed over after it was read is not. One that failed for once gets another go.
    const open = or(eq(finds.state, 'new'), and(eq(finds.state, 'skipped'), isNull(finds.text)), and(eq(finds.state, 'failed'), lt(finds.tries, TRIES_MAX)));
    const rows = await this.handle.db.select().from(finds).where(and(eq(finds.specialtyId, specialtyId), inArray(finds.url, [...urls]), open, this.free())).orderBy(desc(finds.publishedOn), desc(finds.foundAt));
    return rows.map(toFind);
  }

  async caughtUp(ids: readonly string[]): Promise<ReadonlySet<string>> {
    if (!ids.length) return new Set();
    return new Set((await this.handle.db.select({ id: finds.id }).from(finds).where(and(inArray(finds.id, [...ids]), eq(finds.caughtUp, true)))).map((r) => r.id));
  }

  async planned(specialtyId: string): Promise<StoredFind[]> {
    await this.handle.db.update(finds).set({ state: 'failed', why: 'Its writing was cut off every time' }).where(and(eq(finds.specialtyId, specialtyId), eq(finds.state, 'planned'), gte(finds.tries, CUT_OFF_MAX)));
    const rows = await this.handle.db.select().from(finds).where(and(eq(finds.specialtyId, specialtyId), eq(finds.state, 'planned'), this.undrafted())).orderBy(finds.tries, desc(finds.publishedOn));
    return rows.map(toFind);
  }

  async begin(id: string): Promise<void> {
    await this.handle.db.update(finds).set({ tries: sql`${finds.tries} + 1` }).where(eq(finds.id, id));
  }

  async unbegin(id: string): Promise<void> {
    await this.handle.db.update(finds).set({ state: 'planned', why: null, tries: sql`greatest(${finds.tries} - 1, 0)` }).where(eq(finds.id, id));
  }

  async pauseCatchUp(runId: string): Promise<number> {
    const [r] = await this.handle.db.update(catchUps).set({ pauses: sql`${catchUps.pauses} + 1` }).where(eq(catchUps.runId, runId)).returning({ pauses: catchUps.pauses });
    return r?.pauses ?? 0;
  }

  async claimCatchUp(specialtyId: string, day: string, stale: Date, now: Date): Promise<string | null> {
    const fresh = { day, state: 'running', runId: randomUUID(), claimedAt: now, written: 0, note: '' };
    const rows = await this.handle.db
      .insert(catchUps)
      .values({ specialtyId, ...fresh })
      .onConflictDoUpdate({ target: catchUps.specialtyId, set: { ...fresh, pauses: sql`case when ${catchUps.day} = ${day} then ${catchUps.pauses} else 0 end` }, setWhere: or(and(eq(catchUps.state, 'running'), lt(catchUps.claimedAt, stale)), and(ne(catchUps.state, 'running'), lt(catchUps.day, day))) })
      .returning({ runId: catchUps.runId });
    return rows[0]?.runId ?? null;
  }

  async renewCatchUp(runId: string, now: Date): Promise<boolean> {
    return (await this.handle.db.update(catchUps).set({ claimedAt: now }).where(and(eq(catchUps.runId, runId), eq(catchUps.state, 'running'))).returning({ id: catchUps.specialtyId })).length > 0;
  }

  async endCatchUp(runId: string, end: { state: 'done' | 'failed'; written: number; note: string }): Promise<void> {
    await this.handle.db.update(catchUps).set({ ...end, note: end.note.slice(0, 500) }).where(eq(catchUps.runId, runId));
  }

  async byId(id: string): Promise<StoredFind | null> {
    const [r] = await this.handle.db.select().from(finds).where(eq(finds.id, id)).limit(1);
    return r ? toFind(r) : null;
  }

  async settle(id: string, to: { state: StoredFind['state']; why: string; text?: string }): Promise<void> {
    await this.handle.db
      .update(finds)
      .set({ state: to.state, why: to.why.slice(0, 500), ...(to.text === undefined ? {} : { text: to.text }) })
      .where(eq(finds.id, id));
  }

  async claimDay(specialtyId: string, day: string, again: boolean, stale: Date, now: Date): Promise<string | null> {
    const fresh = { state: 'running', runId: randomUUID(), claimedAt: now, found: 0, written: 0, note: '' };
    const left = and(eq(engineDays.state, 'running'), lt(engineDays.claimedAt, stale));
    const rows = await this.handle.db
      .insert(engineDays)
      .values({ specialtyId, day, ...fresh })
      .onConflictDoUpdate({ target: [engineDays.specialtyId, engineDays.day], set: fresh, setWhere: again ? or(ne(engineDays.state, 'running'), left) : left })
      .returning({ runId: engineDays.runId });
    return rows[0]?.runId ?? null;
  }

  async renewDay(runId: string, now: Date): Promise<boolean> {
    return (await this.handle.db.update(engineDays).set({ claimedAt: now }).where(and(eq(engineDays.runId, runId), eq(engineDays.state, 'running'))).returning({ day: engineDays.day })).length > 0;
  }

  async endDay(runId: string, end: { state: 'done' | 'failed'; found: number; written: number; note: string }): Promise<void> {
    await this.handle.db
      .update(engineDays)
      .set({ ...end, note: end.note.slice(0, 500) })
      .where(eq(engineDays.runId, runId));
  }

  async days(max: number): Promise<EngineDay[]> {
    const rows = await this.handle.db.select().from(engineDays).orderBy(desc(engineDays.day), engineDays.specialtyId).limit(max);
    return rows.map((r) => ({ specialtyId: r.specialtyId, day: r.day, state: r.state as EngineDay['state'], found: r.found, written: r.written, note: r.note }));
  }
}
