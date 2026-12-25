import { Inject, Injectable } from '@nestjs/common';
import type { EngineDay } from '@skillrx/contracts';
import type { DbHandle } from '@skillrx/db';
import { engineDays, finds } from '@skillrx/db/schema/updates';
import { and, desc, eq, gte, lt, ne, notExists, or, sql } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { DB } from '../../../platform/database.module';
import type { FoundItem, StoredFind } from '../domain/model';
import type { Finds } from './finds';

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
    const taken = this.handle.db.select({ one: sql`1` }).from(other).where(and(eq(other.url, finds.url), ne(other.id, finds.id), eq(other.state, 'written')));
    const rows = await this.handle.db
      .select()
      .from(finds)
      .where(and(eq(finds.specialtyId, specialtyId), eq(finds.state, 'new'), gte(finds.publishedOn, since), notExists(taken)))
      .orderBy(desc(finds.publishedOn), desc(finds.foundAt))
      .limit(max);
    return rows.map(toFind);
  }

  async byId(id: string): Promise<StoredFind | null> {
    const [r] = await this.handle.db.select().from(finds).where(eq(finds.id, id)).limit(1);
    return r ? toFind(r) : null;
  }

  async settle(id: string, to: { state: StoredFind['state']; why: string; text?: string }): Promise<void> {
    await this.handle.db
      .update(finds)
      .set({ state: to.state, why: to.why.slice(0, 500), tries: sql`${finds.tries} + 1`, ...(to.text === undefined ? {} : { text: to.text }) })
      .where(eq(finds.id, id));
  }

  async claimDay(specialtyId: string, day: string, again: boolean, stale: Date, now: Date): Promise<boolean> {
    const fresh = { state: 'running', claimedAt: now, found: 0, written: 0, note: '' };
    const left = and(eq(engineDays.state, 'running'), lt(engineDays.claimedAt, stale));
    const rows = await this.handle.db
      .insert(engineDays)
      .values({ specialtyId, day, ...fresh })
      .onConflictDoUpdate({ target: [engineDays.specialtyId, engineDays.day], set: fresh, setWhere: again ? or(ne(engineDays.state, 'running'), left) : left })
      .returning({ day: engineDays.day });
    return rows.length > 0;
  }

  async endDay(specialtyId: string, day: string, end: { state: 'done' | 'failed'; found: number; written: number; note: string }): Promise<void> {
    await this.handle.db
      .update(engineDays)
      .set({ ...end, note: end.note.slice(0, 500) })
      .where(and(eq(engineDays.specialtyId, specialtyId), eq(engineDays.day, day)));
  }

  async days(max: number): Promise<EngineDay[]> {
    const rows = await this.handle.db.select().from(engineDays).orderBy(desc(engineDays.day), engineDays.specialtyId).limit(max);
    return rows.map((r) => ({ specialtyId: r.specialtyId, day: r.day, state: r.state as EngineDay['state'], found: r.found, written: r.written, note: r.note }));
  }
}
