import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { SECTION_NOTES_PER_TOPIC_MAX, type SectionNoteBody, type SectionNoteResponse, type SectionNotesResponse } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { PlaceReadService } from '../../content';
import { INK_COST } from '../domain/ink';
import { decideNote, type LiveSections, NOTE_DELETED_KEPT_DAYS, noteBodyKey, noteFits, noteView, orderNotes } from '../domain/section-notes';
import { TokenBucket } from '../domain/token-bucket';
import { SECTION_NOTES, type SectionNotes } from '../repository/section-notes';

const gone = () => new AppError('NOT_FOUND', 'This topic is not available.');

/**
 * A doctor's typed notes on a note's sections (R1-24c): plain text, hers alone, listed by section and counted in My
 * marks. Content says which sections a version has and prints each heading's words (PlaceReadService.noteSections), so
 * a note under a heading changed since shows as from an earlier version. Meters nothing; the guard is ink's weighted
 * rate, a send costing as one ink change, and a send the server already has is never charged.
 */
@Injectable()
export class SectionNotesService {
  private readonly writes = new TokenBucket(INK_COST.perMinute, INK_COST.burst);

  constructor(
    @Inject(SECTION_NOTES) private readonly notes: SectionNotes,
    @Inject(PlaceReadService) private readonly content: PlaceReadService,
  ) {}

  /** Her notes on the live note, in its order of sections; 404 when the note is not live. */
  async list(doctorId: string, slug: string): Promise<SectionNotesResponse> {
    const live = await this.live(slug);
    if (!live) throw gone();
    const rows = orderNotes(await this.notes.list(doctorId, slug), live.sections);
    return { topic: slug, liveVersion: live.version, notes: rows.map((n) => noteView(n, noteFits(n, live.sections))), limit: SECTION_NOTES_PER_TOPIC_MAX };
  }

  /** The notes clock: notes deleted 30 days ago go for good, words and all (every doctor's). */
  async purge(now: Date): Promise<number> {
    const gone = await this.notes.purge(new Date(now.getTime() - NOTE_DELETED_KEPT_DAYS * 86_400_000));
    if (gone) log.info('LEARNING_NOTES_PURGED', 'deleted typed notes past 30 days went for good', { gone });
    return gone;
  }

  /** How many notes she has on the note (My marks). */
  count(doctorId: string, slug: string): Promise<number> {
    return this.notes.count(doctorId, slug);
  }

  /** Create, edit, delete or restore one note. */
  async put(doctorId: string, id: string, body: SectionNoteBody, now = new Date()): Promise<SectionNoteResponse> {
    const bodyHash = createHash('sha256').update(noteBodyKey(body)).digest('hex');
    const held = await this.notes.byId(doctorId, id);
    const first = decideNote(held, body, bodyHash);
    if (first === 'notFound') throw new AppError('NOT_FOUND', 'That note is not there any more.');
    if (first === 'conflict') throw this.conflict();
    // A send that would be refused for its note or section costs nothing (5c review L3).
    const headingPrint = 'deleted' in body ? null : await this.heading(body);
    if (first !== 'same') this.guard(doctorId, now);
    const r = await this.notes.send({ doctorId, id, body, bodyHash, headingPrint, max: SECTION_NOTES_PER_TOPIC_MAX, now });
    if (r.kind === 'notFound') throw new AppError('NOT_FOUND', 'That note is not there any more.');
    if (r.kind === 'conflict') throw this.conflict();
    if (r.kind === 'limit') {
      log.warn('LEARNING_NOTES_LIMIT', 'a note reached its typed notes limit', { max: SECTION_NOTES_PER_TOPIC_MAX });
      throw new AppError('NOTES_LIMIT', `A note holds ${SECTION_NOTES_PER_TOPIC_MAX} of your notes. Delete one to add another.`);
    }
    const note = r.note;
    if (r.wrote) log.info('LEARNING_NOTE_SAVED', 'a typed note was saved', { kind: r.wrote, chars: note.text.length });
    const live = await this.live(note.topicSlug);
    return { note: noteView(note, noteFits(note, live?.sections ?? null)), deleted: note.deletedAt !== null };
  }

  /** The print of the heading the note is written under, at the version on screen; 404 when the note was never live. */
  private async heading(body: Extract<SectionNoteBody, { topic: string }>): Promise<string | null> {
    const at = await this.content.noteSections(body.topic, body.version);
    if (!at) throw gone();
    if (!at.at.known) throw new AppError('VALIDATION_FAILED', 'That version of the note was never published.', [{ path: 'version', message: 'not a published version of this topic' }]);
    if (body.section === '') return null;
    const s = at.sections.find((x) => x.id === body.section);
    if (!s) throw new AppError('VALIDATION_FAILED', 'That section is not in this version of the note.', [{ path: 'section', message: 'not a section of this version' }]);
    return s.print;
  }

  /** The live note's sections in order, with each heading's print; null when the note is not live. */
  private async live(slug: string): Promise<{ version: number; sections: LiveSections } | null> {
    const now = await this.content.noteSections(slug);
    if (!now || now.liveVersion === null || !now.at.known) return null;
    return { version: now.liveVersion, sections: new Map(now.sections.map((s, at) => [s.id, { print: s.print, at }])) };
  }

  private conflict(): AppError {
    log.warn('LEARNING_NOTE_CONFLICT', 'a typed note was sent with a step the server has, with another body');
    return new AppError('CONFLICT', 'This note was changed on another device. Reload the note to see yours.');
  }

  private guard(doctorId: string, now: Date): void {
    if (this.writes.take(doctorId, INK_COST.change, now.getTime())) return;
    log.warn('LEARNING_NOTES_RATE_LIMITED', 'too many typed note changes in a minute');
    throw new AppError('RATE_LIMITED', 'That is a lot of changes in a minute. Wait a moment and try again.', undefined, { retryAfterSeconds: 60 });
  }
}
