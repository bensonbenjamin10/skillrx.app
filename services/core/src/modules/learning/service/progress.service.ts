import { Inject, Injectable } from '@nestjs/common';
import type { CompleteTopicBody, CompletionResponse, TopicSummaryResponse } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { AnswerKeyService } from '../../content';
import { stillApplies } from '../domain/grading';
import { reachedEnd } from '../domain/reading';
import type { StoredCompletion } from '../domain/model';
import { summarize } from '../domain/summary';
import { ATTEMPTS, type Attempts } from '../repository/attempts';
import { POSITIONS, type Positions } from '../repository/positions';
import { PROGRESS, type Progress } from '../repository/progress';
import { CardsService } from './cards.service';
import { ListenPlaceService } from './listen-place.service';

/** A topic the doctor finished, as other contexts see it. */
export type FinishedTopic = StoredCompletion;

/**
 * Finishing topics (spine steps 9 and 10) and the doctor's activity. The path context reads finished topics and
 * active days here (through modules/learning/index.ts) to plan Today; it never reads learning's tables.
 */
@Injectable()
export class ProgressService {
  constructor(
    @Inject(AnswerKeyService) private readonly keys: AnswerKeyService,
    @Inject(ATTEMPTS) private readonly attempts: Attempts,
    @Inject(PROGRESS) private readonly progress: Progress,
    @Inject(POSITIONS) private readonly positions: Positions,
    @Inject(CardsService) private readonly cards: CardsService,
    @Inject(ListenPlaceService) private readonly listening: ListenPlaceService,
  ) {}

  /**
   * The doctor reached the end of a live note (the app finishes it there, or she asks). The first finish is kept; a repeat returns it. A first
   * finish needs proof of reading: the doctor's saved place must be at the end of the note (domain/reading.ts), or their
   * listen place at the end of the live version (R1-25 P5: listening to the end counts as reading; ListenPlaceService.ended),
   * else TOPIC_NOT_READ.
   */
  async complete(doctorId: string, slug: string, body: CompleteTopicBody, now = new Date()): Promise<CompletionResponse> {
    const key = await this.keys.liveKey(slug);
    if (!key) throw new AppError('NOT_FOUND', 'This topic is not available.');
    if (
      !(await this.progress.completion(doctorId, slug)) &&
      !reachedEnd(key, await this.positions.find(doctorId, slug)) &&
      !(await this.listening.ended(doctorId, slug, key, now))
    )
      throw new AppError('TOPIC_NOT_READ', 'Read to the end of the note before you finish it.');
    const stored = await this.progress.complete(doctorId, { topicSlug: slug, topicVersion: key.version, readingSeconds: body.readingSeconds ?? null, completedAt: now });
    // The finished topic's cards (pearls, mnemonics, traps, written cards). Made on every finish call, once each, so a
    // retry after a lost response still makes them.
    await this.cards.fromTopic(doctorId, slug, now);
    const [all, counted] = await Promise.all([this.progress.completions(doctorId), this.attempts.counted(doctorId, slug)]);
    return {
      completedAt: stored.completion.completedAt.toISOString(),
      firstFinish: stored.inserted && all.length === 1 && all[0]?.topicSlug === slug,
      summary: summarize(key, stillApplies(key, counted)),
    };
  }

  /** What the doctor did in a live topic (the first win's numbers), read only: it never finishes anything. */
  async summary(doctorId: string, slug: string): Promise<TopicSummaryResponse> {
    const key = await this.keys.liveKey(slug);
    if (!key) throw new AppError('NOT_FOUND', 'This topic is not available.');
    const [finished, counted] = await Promise.all([this.progress.completion(doctorId, slug), this.attempts.counted(doctorId, slug)]);
    return { completedAt: finished?.completedAt.toISOString() ?? null, summary: summarize(key, stillApplies(key, counted)) };
  }

  /** When the doctor finished `slug`, or null. */
  async completedAt(doctorId: string, slug: string): Promise<Date | null> {
    return (await this.progress.completion(doctorId, slug))?.completedAt ?? null;
  }

  /** Every topic the doctor finished, oldest first. */
  finished(doctorId: string): Promise<FinishedTopic[]> {
    return this.progress.completions(doctorId);
  }

  /** Whether the doctor has finished a note yet (platform/first-note.ts: identity's Me asks, for ad measurement's lede). */
  firstNoteDone(doctorId: string): Promise<boolean> {
    return this.progress.anyCompletion(doctorId);
  }

  /** Dates in `tz`, from `from` to `to` inclusive, on which the doctor read, listened (R1-25 P5), answered or finished something. */
  activeDates(doctorId: string, tz: string, from: string, to: string): Promise<string[]> {
    return this.progress.activeDates(doctorId, tz, from, to);
  }
}
