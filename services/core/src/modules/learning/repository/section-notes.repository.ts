import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { sectionNotes } from '@skillrx/db/schema/learning';
import { and, count, eq, isNull, lt, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import { decideNote, NOTE_UNDO_GRACE_MS, NOTES_DELETED_PER_TOPIC_MAX, type StoredNote } from '../domain/section-notes';

type Tx = Parameters<Parameters<DbHandle['db']['transaction']>[0]>[0];
import type { NoteSend, NoteSendResult, SectionNotes } from './section-notes';
import { LOCKS } from '../../../platform/locks';

/** Advisory lock namespace for one doctor's typed notes (taken after INK_LOCK by the account eraser). */
export const NOTES_LOCK = LOCKS.learningNotes;

const inNote = (doctorId: string, topicSlug: string) => and(eq(sectionNotes.doctorId, doctorId), eq(sectionNotes.topicSlug, topicSlug));
const toNote = ({ doctorId: _doctor, ...r }: typeof sectionNotes.$inferSelect): StoredNote => r;

@Injectable()
export class DrizzleSectionNotes implements SectionNotes {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  private get db() {
    return this.handle.db;
  }

  async list(doctorId: string, topicSlug: string): Promise<StoredNote[]> {
    return (await this.db.select().from(sectionNotes).where(and(inNote(doctorId, topicSlug), isNull(sectionNotes.deletedAt)))).map(toNote);
  }

  async count(doctorId: string, topicSlug: string): Promise<number> {
    const [r] = await this.db.select({ n: count() }).from(sectionNotes).where(and(inNote(doctorId, topicSlug), isNull(sectionNotes.deletedAt)));
    return Number(r?.n ?? 0);
  }

  async byId(doctorId: string, id: string): Promise<StoredNote | null> {
    const [r] = await this.db.select().from(sectionNotes).where(and(eq(sectionNotes.doctorId, doctorId), eq(sectionNotes.id, id))).limit(1);
    return r ? toNote(r) : null;
  }

  send(s: NoteSend): Promise<NoteSendResult> {
    const { doctorId, id, body, bodyHash, now } = s;
    return this.db.transaction(async (tx): Promise<NoteSendResult> => {
      await tx.execute(sql`select pg_advisory_xact_lock(${NOTES_LOCK}, hashtext(${doctorId}))`);
      const mine = and(eq(sectionNotes.doctorId, doctorId), eq(sectionNotes.id, id));
      const [held] = await tx.select().from(sectionNotes).where(mine).for('update');
      const row = held ? toNote(held) : null;
      const what = decideNote(row, body, bodyHash);
      if (what === 'same') return { kind: 'done', note: row!, wrote: null };
      if (what === 'conflict' || what === 'notFound') return { kind: what };
      const standing = async (topic: string) => Number((await tx.select({ n: count() }).from(sectionNotes).where(and(inNote(doctorId, topic), isNull(sectionNotes.deletedAt))))[0]?.n ?? 0);
      if ('deleted' in body) {
        // A second delete keeps the first one's time, so the 30 days are not pushed back (5c review L2).
        const [r] = await tx.update(sectionNotes).set({ step: body.step, bodyHash, deletedAt: row!.deletedAt ?? now, updatedAt: now }).where(mine).returning();
        await this.trimDeleted(tx, doctorId, row!.topicSlug);
        return { kind: 'done', note: toNote(r!), wrote: 'delete' };
      }
      const fields = { section: body.section, text: body.text, topicVersion: body.version, headingPrint: s.headingPrint, step: body.step, bodyHash, updatedAt: now, deletedAt: null };
      if (what === 'apply') {
        // A restore is never refused as the toast's Undo; later, it counts as a new note does (5c review M2).
        const late = row!.deletedAt !== null && now.getTime() - row!.deletedAt.getTime() > NOTE_UNDO_GRACE_MS;
        if (late && (await standing(body.topic)) >= s.max) return { kind: 'limit' };
        const [r] = await tx.update(sectionNotes).set(fields).where(mine).returning();
        return { kind: 'done', note: toNote(r!), wrote: row!.deletedAt ? 'restore' : 'edit' };
      }
      if ((await standing(body.topic)) >= s.max) return { kind: 'limit' };
      const [r] = await tx.insert(sectionNotes).values({ id, doctorId, topicSlug: body.topic, createdAt: now, ...fields }).returning();
      return { kind: 'done', note: toNote(r!), wrote: 'create' };
    });
  }

  async purge(before: Date): Promise<number> {
    return (await this.db.delete(sectionNotes).where(lt(sectionNotes.deletedAt, before)).returning({ id: sectionNotes.id })).length;
  }

  /** Past NOTES_DELETED_PER_TOPIC_MAX deleted notes on the note, the oldest deleted go for good (5c review M2). */
  private async trimDeleted(tx: Tx, doctorId: string, topicSlug: string): Promise<void> {
    await tx.execute(sql`delete from learning.section_notes where doctor_id = ${doctorId} and (doctor_id, id) in (
      select doctor_id, id from learning.section_notes where doctor_id = ${doctorId} and topic_slug = ${topicSlug} and deleted_at is not null
      order by deleted_at desc, id offset ${NOTES_DELETED_PER_TOPIC_MAX})`);
  }
}
