import { Inject, Injectable } from '@nestjs/common';
import { UPDATES_LIST_MAX, UPDATES_WINDOW_DAYS, type UpdateArticle, type UpdateFeed } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { DOCTOR_STUDY, type DoctorStudy } from '../../../platform/study';
import { SavedReadService } from '../../content';
import { CatalogueService } from '../../curriculum';
import type { ReadableUpdate } from '../domain/model';
import { correctedSince, toArticle, toCard, toQuestion } from '../domain/view';
import { ARTICLES, type Articles } from '../repository/articles';
import { UPDATE_DOCTORS, type UpdateDoctors } from '../repository/doctors';
import { UpdatesOriginalService } from './original.service';

const DAY_MS = 86_400_000;
const QUESTIONS_SHOWN = 20;

/** Updates as a doctor reads them (ADR-0038): their specialty's list, one update, and saving it. Free: the meter is never asked. */
@Injectable()
export class UpdatesReadingService {
  constructor(
    @Inject(ARTICLES) private readonly articles: Articles,
    @Inject(UPDATE_DOCTORS) private readonly doctors: UpdateDoctors,
    @Inject(DOCTOR_STUDY) private readonly study: DoctorStudy,
    @Inject(CatalogueService) private readonly catalogue: CatalogueService,
    @Inject(SavedReadService) private readonly notes: SavedReadService,
    @Inject(UpdatesOriginalService) private readonly originals: UpdatesOriginalService,
  ) {}

  async feed(doctorId: string, now = new Date()): Promise<UpdateFeed> {
    const { specialtyId, rows, saved } = await this.list(doctorId, now);
    const opened = await this.doctors.opened(doctorId, rows.filter((u) => u.live.corrections.length).map((u) => u.id));
    return { subject: this.catalogue.subject(specialtyId), updates: rows.map((u) => toCard(u.live.document, u.live.publishedAt, saved.has(u.id), correctedSince(u, opened.get(u.id)))) };
  }

  async open(doctorId: string, slug: string, now = new Date()): Promise<UpdateArticle> {
    const update = await this.readable(slug);
    const { live } = update;
    this.originals.warm(live);
    const [list, questions, titles] = await Promise.all([this.list(doctorId, now), this.doctors.questions(update.id, doctorId, QUESTIONS_SHOWN), this.titles(live.document.notes.map((n) => n.slug)), this.noteOpened(doctorId, update, now)]);
    const at = list.rows.findIndex((u) => u.id === update.id);
    // The one after it in her list; from an update outside it (another specialty's link), the newest of her own.
    const next = list.rows[at + 1] ?? null;
    return toArticle({
      document: live.document,
      version: live.version,
      publishedAt: live.publishedAt,
      checkedAt: live.checkedAt,
      checkedBy: live.checkedBy,
      corrections: live.corrections,
      saved: list.saved.has(update.id),
      titles,
      questions: questions.map((q) => toQuestion(q, doctorId)),
      next,
    });
  }

  /** Kept so that a later correction can be marked for this doctor. The page never waits on it to be right. */
  private async noteOpened(doctorId: string, u: ReadableUpdate, now: Date): Promise<void> {
    try {
      await this.doctors.setOpened(doctorId, u.id, u.live.version, now);
    } catch (e) {
      log.warn('UPDATE_OPEN_UNKEPT', e instanceof Error ? e.name : 'unknown', { slug: u.live.document.slug });
    }
  }

  async save(doctorId: string, slug: string, saved: boolean, now = new Date()): Promise<{ saved: boolean }> {
    // Unsaving one that was withdrawn meanwhile is still the doctor's to do; it is no longer in any list.
    const update = await this.articles.bySlug(slug);
    if (!update?.live || (saved && update.withdrawn)) throw gone();
    await this.doctors.setSaved(doctorId, update.id, saved, now);
    return { saved };
  }

  async readable(slug: string): Promise<ReadableUpdate> {
    const update = await this.articles.readable(slug);
    if (!update) throw gone();
    return update;
  }

  /** The titles of those of these notes that are live. */
  async titles(slugs: readonly string[]): Promise<Map<string, string>> {
    if (!slugs.length) return new Map();
    const facts = await this.notes.savedFacts(slugs.map((slug) => ({ slug, kind: 'section' as const, anchorId: '' })));
    return new Map(facts.map((f) => [f.slug, f.topicTitle]));
  }

  private async list(doctorId: string, now: Date) {
    const [{ specialtyId }, savedIds] = await Promise.all([this.study.studyOf(doctorId), this.doctors.savedIds(doctorId)]);
    const rows = await this.articles.feed(specialtyId, new Date(now.getTime() - UPDATES_WINDOW_DAYS * DAY_MS), savedIds, UPDATES_LIST_MAX);
    return { specialtyId, rows, saved: new Set(savedIds) };
  }
}

const gone = () => new AppError('NOT_FOUND', 'That update is no longer here.');
