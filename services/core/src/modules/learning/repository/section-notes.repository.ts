import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { sectionNotes } from '@skillrx/db/schema/learning';
import { and, count, eq, isNotNull, isNull, lt, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import { decideNote, NOTE_TEXT_KEPT_DAYS, type StoredNote } from '../domain/section-notes';
import type { NoteSend, NoteSendResult, SectionNotes } from './section-notes';

/** Advisory lock namespace for one doctor's typed notes (taken after INK_LOCK by the account eraser). */
export const NOTES_LOCK = 2403;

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
      // Deleted notes keep their text 30 days for an Undo; then it is cleared (the row stays, so its step holds).
      const cut = new Date(now.getTime() - NOTE_TEXT_KEPT_DAYS * 86_400_000);
      await tx.update(sectionNotes).set({ text: null }).where(and(eq(sectionNotes.doctorId, doctorId), isNotNull(sectionNotes.text), lt(sectionNotes.deletedAt, cut)));
      const [held] = await tx.select().from(sectionNotes).where(and(eq(sectionNotes.doctorId, doctorId), eq(sectionNotes.id, id))).for('update');
      const row = held ? toNote(held) : null;
      const what = decideNote(row, body, bodyHash);
      if (what === 'same') return { kind: 'done', note: row! };
      if (what === 'conflict' || what === 'notFound') return { kind: what };
      if ('deleted' in body) {
        const [r] = await tx.update(sectionNotes).set({ step: body.step, bodyHash, deletedAt: now, updatedAt: now }).where(and(eq(sectionNotes.doctorId, doctorId), eq(sectionNotes.id, id))).returning();
        return { kind: 'done', note: toNote(r!) };
      }
      const fields = { section: body.section, text: body.text, topicVersion: body.version, headingPrint: s.headingPrint, step: body.step, bodyHash, updatedAt: now, deletedAt: null };
      if (what === 'apply') {
        const [r] = await tx.update(sectionNotes).set(fields).where(and(eq(sectionNotes.doctorId, doctorId), eq(sectionNotes.id, id))).returning();
        return { kind: 'done', note: toNote(r!) };
      }
      const [{ n } = { n: 0 }] = await tx.select({ n: count() }).from(sectionNotes).where(and(inNote(doctorId, body.topic), isNull(sectionNotes.deletedAt)));
      if (Number(n) >= s.max) return { kind: 'limit' };
      const [r] = await tx.insert(sectionNotes).values({ id, doctorId, topicSlug: body.topic, createdAt: now, ...fields }).returning();
      return { kind: 'done', note: toNote(r!) };
    });
  }
}
