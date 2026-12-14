import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { listenPlaces } from '@skillrx/db/schema/learning';
import { and, eq, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { StoredListenPlace } from '../domain/listen-place';
import type { ListenPlaces } from './listen-places';

type Row = typeof listenPlaces.$inferSelect;
/** The voice was checked by the contract (and the check constraint) before it was written. */
const toPlace = (r: Row): StoredListenPlace => ({
  topicVersion: r.topicVersion,
  sectionId: r.sectionId,
  sentenceId: r.sentenceId,
  voice: r.voice as StoredListenPlace['voice'],
  at: r.at,
  finishedAt: r.finishedAt,
});

@Injectable()
export class DrizzleListenPlaces implements ListenPlaces {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async find(doctorId: string, topicSlug: string): Promise<StoredListenPlace | null> {
    const [r] = await this.handle.db
      .select()
      .from(listenPlaces)
      .where(and(eq(listenPlaces.doctorId, doctorId), eq(listenPlaces.topicSlug, topicSlug)))
      .limit(1);
    return r ? toPlace(r) : null;
  }

  async save(doctorId: string, topicSlug: string, p: StoredListenPlace, now: Date): Promise<StoredListenPlace> {
    // One statement, as reading positions: insert, or overwrite only when this save is newer, so two devices cannot
    // interleave and a slow older save changes nothing (the whole place, its end included, is last-write-wins).
    const values = { topicVersion: p.topicVersion, sectionId: p.sectionId, sentenceId: p.sentenceId, voice: p.voice, at: p.at, finishedAt: p.finishedAt, updatedAt: now };
    const [saved] = await this.handle.db
      .insert(listenPlaces)
      .values({ doctorId, topicSlug, ...values })
      .onConflictDoUpdate({ target: [listenPlaces.doctorId, listenPlaces.topicSlug], set: values, setWhere: sql`${listenPlaces.at} < excluded.at` })
      .returning();
    if (saved) return toPlace(saved);
    return (await this.find(doctorId, topicSlug))!;
  }
}
