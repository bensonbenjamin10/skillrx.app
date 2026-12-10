import { Inject, Injectable } from '@nestjs/common';
import type { CompleteTopicBody, CompletionResponse } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { AnswerKeyService } from '../../content';
import { stillApplies } from '../domain/grading';
import type { StoredCompletion } from '../domain/model';
import { summarize } from '../domain/summary';
import { ATTEMPTS, type Attempts } from '../repository/attempts';
import { PROGRESS, type Progress } from '../repository/progress';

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
  ) {}

  /** The doctor reached the end of a live note and tapped Finish. The first finish is kept; a repeat returns it. */
  async complete(doctorId: string, slug: string, body: CompleteTopicBody, now = new Date()): Promise<CompletionResponse> {
    const key = await this.keys.liveKey(slug);
    if (!key) throw new AppError('NOT_FOUND', 'This topic is not available.');
    const stored = await this.progress.complete(doctorId, { topicSlug: slug, topicVersion: key.version, readingSeconds: body.readingSeconds ?? null, completedAt: now });
    const [all, counted] = await Promise.all([this.progress.completions(doctorId), this.attempts.counted(doctorId, slug)]);
    return {
      completedAt: stored.completedAt.toISOString(),
      firstTopic: all[0]?.topicSlug === slug,
      summary: summarize(key, stillApplies(key, counted)),
    };
  }

  /** When the doctor finished `slug`, or null. */
  async completedAt(doctorId: string, slug: string): Promise<Date | null> {
    return (await this.progress.completion(doctorId, slug))?.completedAt ?? null;
  }

  /** Every topic the doctor finished, oldest first. */
  finished(doctorId: string): Promise<FinishedTopic[]> {
    return this.progress.completions(doctorId);
  }

  /** Dates in `tz`, from `from` to `to` inclusive, on which the doctor read, answered or finished something. */
  activeDates(doctorId: string, tz: string, from: string, to: string): Promise<string[]> {
    return this.progress.activeDates(doctorId, tz, from, to);
  }
}
