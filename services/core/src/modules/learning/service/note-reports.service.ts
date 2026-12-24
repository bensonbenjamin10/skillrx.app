import { Inject, Injectable } from '@nestjs/common';
import { NOTE_REPORT_WORDS_SHOWN, NOTE_REPORTS_PER_DAY, type NoteReportList, type NoteReportResponse, type NoteReportUndone, type PostNoteReportBody } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { AnswerKeyService } from '../../content';
import { NOTE_REPORTS, type NoteReports } from '../repository/note-reports';

const DAY_MS = 24 * 3600_000;

/**
 * "Report an error" in a note (R1-270): on a question from its explanation, or on the note where the doctor is reading,
 * from Contents. Free, like a card's report: the meter is never asked. It is kept for a reviewer and changes nothing for
 * the doctor; Undo takes it back.
 */
@Injectable()
export class NoteReportsService {
  constructor(
    @Inject(AnswerKeyService) private readonly keys: AnswerKeyService,
    @Inject(NOTE_REPORTS) private readonly reports: NoteReports,
  ) {}

  async report(doctorId: string, b: PostNoteReportBody, now = new Date()): Promise<NoteReportResponse> {
    const key = await this.keys.liveKey(b.slug);
    if (!key) throw new AppError('NOT_FOUND', 'This topic is not available.');
    const there = b.target.kind === 'question' ? key.questions.some((q) => q.id === b.target.id) : key.blockIds.includes(b.target.id);
    if (!there) throw new AppError('NOT_FOUND', 'That part is no longer in the note.');
    if (b.version > key.version) throw new AppError('VALIDATION_FAILED', 'That version of the note does not exist.', [{ path: 'version', message: 'later than the live version' }]);
    const r = await this.reports.add(
      { id: b.id, doctorId, topicSlug: b.slug, topicVersion: b.version, target: b.target, what: b.what, words: b.words ?? null },
      now,
      { since: new Date(now.getTime() - DAY_MS), max: NOTE_REPORTS_PER_DAY },
    );
    if (r.kind === 'limited') {
      log.warn('LEARNING_NOTE_REPORT_RATE_LIMITED', 'too many reports of errors in a day');
      throw new AppError('RATE_LIMITED', 'That is a lot of reports in one day. Try again tomorrow.');
    }
    if (r.kind === 'taken') throw new AppError('CONFLICT', 'That report id was already used.');
    // Never her words: they stay in the row for the reviewer.
    if (r.kind === 'created') log.info('LEARNING_NOTE_REPORTED', 'a doctor reported an error in a note', { topicSlug: b.slug, topicVersion: b.version, kind: b.target.kind, targetId: b.target.id, what: b.what });
    return { id: r.id, created: r.kind === 'created' };
  }

  async undo(doctorId: string, id: string): Promise<NoteReportUndone> {
    await this.reports.remove(doctorId, id);
    return { id };
  }

  reported(doctorId: string, slug: string, version: number): Promise<string[]> {
    return this.reports.questions(doctorId, slug, version);
  }

  async groups(limit = 50): Promise<NoteReportList> {
    return { groups: await this.reports.groups(limit, NOTE_REPORT_WORDS_SHOWN) };
  }
}
