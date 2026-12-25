import { Inject, Injectable, type OnApplicationShutdown } from '@nestjs/common';
import { type AdminUpdateQuestions, type PostUpdateQuestionBody, UPDATE_QUESTIONS_OPEN_MAX, type UpdateQuestion } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { DirectoryService, RolesService } from '../../identity';
import { ReminderDeliveryService } from '../../messaging';
import type { StoredQuestion } from '../domain/model';
import { toQuestion } from '../domain/view';
import { ARTICLES, type Articles } from '../repository/articles';
import { type QuestionKept, UPDATE_DOCTORS, type UpdateDoctors } from '../repository/doctors';
import { UpdatesReadingService } from './reading.service';

const LISTED = 100;
const NAME_FIRST = 'An answer names the doctor who gave it: set your name first (Me, or PATCH /v1/me).';
const HOUR_MS = 3_600_000;
/** Reviewing doctors are told between 8 am and 10 pm, India time. */
const FROM_HOUR = 8;
const TO_HOUR = 22;

/**
 * Questions that wait for a reviewing doctor (ADR-0039): Rx passes on what it cannot answer, or the asker sends one.
 * The reviewing doctors are told; the answer stands under the update for everyone, with no asker named; the asker is
 * told. Today the reviewing doctors are the admins (identity's RolesService decides).
 */
@Injectable()
export class UpdatesQuestionsService implements OnApplicationShutdown {
  private readonly telling = new Set<Promise<void>>();

  constructor(
    @Inject(ARTICLES) private readonly articles: Articles,
    @Inject(UPDATE_DOCTORS) private readonly doctors: UpdateDoctors,
    @Inject(UpdatesReadingService) private readonly reading: UpdatesReadingService,
    @Inject(DirectoryService) private readonly directory: DirectoryService,
    @Inject(RolesService) private readonly roles: RolesService,
    @Inject(ReminderDeliveryService) private readonly delivery: ReminderDeliveryService,
  ) {}

  /** Sent by the asker themselves. */
  async send(doctorId: string, slug: string, b: PostUpdateQuestionBody, now = new Date()): Promise<UpdateQuestion> {
    const { id } = await this.reading.readable(slug);
    const kept = await this.keep(doctorId, id, b, false, now);
    if (kept.kind === 'taken') throw new AppError('CONFLICT', 'That question id was already used.');
    if (kept.kind === 'limited') throw new AppError('RATE_LIMITED', `You have ${UPDATE_QUESTIONS_OPEN_MAX} questions waiting. Once one is answered, you can send another.`);
    return toQuestion(kept.question, doctorId);
  }

  /** Rx had no answer. False: it does not wait, because too many of the asker's do. */
  async passOn(doctorId: string, articleId: string, q: PostUpdateQuestionBody, now: Date): Promise<boolean> {
    // Rx took some seconds: an account deleted meanwhile leaves no question behind.
    if (!(await this.directory.exists(doctorId))) return false;
    return (await this.keep(doctorId, articleId, q, true, now)).kind === 'kept';
  }

  async takeBack(doctorId: string, id: string): Promise<{ id: string }> {
    await this.doctors.takeBack(doctorId, id);
    return { id };
  }

  async waiting(): Promise<AdminUpdateQuestions> {
    const rows = await this.doctors.waiting(LISTED);
    const about = await this.liveOf(rows);
    return {
      questions: rows.flatMap((q) => {
        const u = about.get(q.articleId);
        return u ? [{ id: q.id, slug: u.slug, title: u.title, words: q.words, askedAt: q.askedAt.toISOString(), byRx: q.byRx }] : [];
      }),
    };
  }

  async answer(id: string, words: string, adminId: string, now = new Date()): Promise<{ id: string; by: string }> {
    const by = await this.directory.publicName(adminId);
    if (!by) throw new AppError('VALIDATION_FAILED', NAME_FIRST, [{ path: 'reviewer', message: NAME_FIRST }]);
    const done = await this.doctors.answer(id, { words, by, adminId }, now);
    if (!done) throw new AppError('NOT_FOUND', 'That question was not found. The doctor may have taken it back.');
    log.info('UPDATE_QUESTION_ANSWERED', 'a reviewing doctor answered', { questionId: id, corrected: !done.first });
    // A corrected answer is there to be read; the asker is told once.
    if (done.first) this.later(this.tellAsker(done.question, by, now), id);
    return { id, by };
  }

  async close(id: string, adminId: string, now = new Date()): Promise<{ id: string }> {
    if (!(await this.doctors.close(id, adminId, now))) throw new AppError('NOT_FOUND', 'That question is no longer waiting.');
    log.info('UPDATE_QUESTION_CLOSED', 'a reviewing doctor left a question without an answer', { questionId: id });
    return { id };
  }

  /** Tells the reviewing doctors, in one message, of the questions that came since they were last told. Returns how many. */
  async tellReviewers(now = new Date()): Promise<number> {
    const hour = Math.floor(((now.getTime() + 5.5 * HOUR_MS) % (24 * HOUR_MS)) / HOUR_MS);
    if (hour < FROM_HOUR || hour >= TO_HOUR) return 0;
    const reachable = [...(await this.delivery.reachableByPush(await this.roles.adminIds()))];
    // Nobody to tell: they stay untold, and are told once an admin's phone takes notifications.
    if (!reachable.length) return 0;
    const fresh = await this.doctors.takeUntold(now);
    let told = 0;
    try {
      told = await this.tell(reachable, fresh, now);
    } catch (e) {
      log.warn('UPDATE_TELL_FAILED', e instanceof Error ? e.name : 'unknown', { to: 'reviewers' });
    }
    if (told) log.info('UPDATE_REVIEWERS_TOLD', 'reviewing doctors were told of waiting questions', { questions: told });
    else await this.doctors.untell(fresh.map((q) => q.id));
    return told;
  }

  /** Waits for the messages under way (tests, and a shutdown). */
  async idle(): Promise<void> {
    await Promise.all([...this.telling]);
  }

  async onApplicationShutdown(): Promise<void> {
    await this.idle();
  }

  private async keep(doctorId: string, articleId: string, q: PostUpdateQuestionBody, byRx: boolean, now: Date): Promise<QuestionKept> {
    const kept = await this.doctors.ask({ id: q.id, doctorId, articleId, words: q.words, byRx }, UPDATE_QUESTIONS_OPEN_MAX, now);
    log.info('UPDATE_QUESTION', 'a question for a reviewing doctor', { questionId: q.id, byRx, kept: kept.kind });
    return kept;
  }

  /** One message for all of them. Returns how many it told of: none when no phone took it. */
  private async tell(reviewers: readonly string[], fresh: readonly StoredQuestion[], now: Date): Promise<number> {
    const about = await this.liveOf(fresh);
    const listed = fresh.filter((q) => about.has(q.articleId));
    if (!listed.length) return 0;
    const one = listed.length === 1;
    const title = one ? 'A doctor’s question waits for you' : `${listed.length} questions from doctors wait for you`;
    const body = one ? `About: ${about.get(listed[0]!.articleId)!.title}` : 'Open Updates to check to answer them.';
    const sent = await this.delivery.push(reviewers.map((doctorId) => ({ doctorId, title, body, url: '/updates/review' })), now);
    return [...sent.values()].includes('SENT') ? listed.length : 0;
  }

  private async tellAsker(q: StoredQuestion, by: string, now: Date): Promise<void> {
    const u = (await this.liveOf([q])).get(q.articleId);
    if (!u || (await this.directory.closing(q.doctorId))) return;
    await this.delivery.push([{ doctorId: q.doctorId, title: 'Your question is answered', body: `${by} answered. About: ${u.title}`, url: `/updates/${u.slug}` }], now);
  }

  /** A message that fails is logged, never the answer's failure: it stands under the update all the same. */
  private later(work: Promise<void>, questionId: string): void {
    const run: Promise<void> = work.catch((e: unknown) => log.warn('UPDATE_TELL_FAILED', e instanceof Error ? e.name : 'unknown', { to: 'asker', questionId })).finally(() => this.telling.delete(run));
    this.telling.add(run);
  }

  /** The updates these are about, those a doctor can still read. */
  private async liveOf(rows: readonly StoredQuestion[]): Promise<Map<string, { slug: string; title: string }>> {
    const found = await Promise.all([...new Set(rows.map((q) => q.articleId))].map((id) => this.articles.byId(id)));
    return new Map(found.flatMap((u) => (u?.live && !u.withdrawn ? [[u.id, { slug: u.slug, title: u.live.document.title }] as const] : [])));
  }
}
