import { Inject, Injectable } from '@nestjs/common';
import type { AttemptResponse, PositionResponse, PostAttemptBody, PutPositionBody, RecordedAttempt, TopicLearningState } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { AnswerKeyService } from '../../content';
import { grade, marksFor, notAfter } from '../domain/grading';
import type { AnswerKey, StoredAttempt, StoredPosition } from '../domain/model';
import { ATTEMPTS, type Attempts } from '../repository/attempts';
import { POSITIONS, type Positions } from '../repository/positions';

const toWire = (a: StoredAttempt): RecordedAttempt => ({
  questionId: a.questionId,
  phase: a.phase,
  chosen: a.chosen,
  confidence: a.confidence,
  correct: a.correct,
  counted: a.counted,
  answeredAt: a.answeredAt.toISOString(),
});
const positionWire = (p: StoredPosition) => ({ blockId: p.blockId, version: p.topicVersion, at: p.at.toISOString() });

/**
 * A doctor's reading of a topic (spine step 11): where they are, what they answered, and the margin marks that follow.
 * Every verdict is decided here against the live, signed-off version (content's answer key); the app sends a pick and
 * a confidence, never a result.
 */
@Injectable()
export class LearningService {
  constructor(
    @Inject(AnswerKeyService) private readonly keys: AnswerKeyService,
    @Inject(ATTEMPTS) private readonly attempts: Attempts,
    @Inject(POSITIONS) private readonly positions: Positions,
  ) {}

  async state(doctorId: string, slug: string): Promise<TopicLearningState> {
    const key = await this.key(slug);
    const [position, counted, misses] = await Promise.all([
      this.positions.find(doctorId, slug),
      this.attempts.counted(doctorId, slug, key.version),
      this.attempts.misses(doctorId, slug),
    ]);
    return {
      slug,
      version: key.version,
      // A block a later version removed is no place to resume: start at the top.
      position: position && key.blockIds.includes(position.blockId) ? positionWire(position) : null,
      attempts: counted.map(toWire),
      marks: marksFor(key, counted),
      misses,
    };
  }

  async savePosition(doctorId: string, slug: string, body: PutPositionBody, now = new Date()): Promise<PositionResponse> {
    const key = await this.key(slug);
    if (!key.blockIds.includes(body.blockId)) throw new AppError('VALIDATION_FAILED', 'That block is not in this note.', [{ path: 'blockId', message: 'not a block of the live version' }]);
    const saved = await this.positions.save(doctorId, slug, { blockId: body.blockId, topicVersion: key.version, at: notAfter(new Date(body.at), now) }, now);
    return { position: positionWire(saved) };
  }

  async answer(doctorId: string, slug: string, body: PostAttemptBody, now = new Date()): Promise<AttemptResponse> {
    const key = await this.key(slug);
    const g = grade(key, body.questionId, body.phase, body.chosen);
    if (!g.ok) throw new AppError(g.code, g.message);
    const stored = await this.attempts.record({
      id: body.attemptId,
      doctorId,
      topicSlug: slug,
      topicVersion: key.version,
      questionId: body.questionId,
      phase: body.phase,
      chosen: body.chosen,
      confidence: body.confidence,
      correct: g.correct,
      answeredAt: notAfter(body.answeredAt ? new Date(body.answeredAt) : now, now),
    });
    // The id is the app's: one already used by someone else, or for a different answer, is never adopted.
    if (stored.doctorId !== doctorId || stored.topicSlug !== slug || stored.questionId !== body.questionId || stored.phase !== body.phase || stored.chosen !== body.chosen) {
      log.warn('LEARNING_ATTEMPT_ID_REUSED', 'an attempt id came back with a different answer');
      throw new AppError('CONFLICT', 'That answer id was already used for another answer.');
    }
    const [counted, misses] = await Promise.all([this.attempts.counted(doctorId, slug, key.version), this.attempts.misses(doctorId, slug)]);
    return { attempt: toWire(stored), correctOption: g.correctOption, marks: marksFor(key, counted), misses: misses[body.questionId] ?? 0 };
  }

  private async key(slug: string): Promise<AnswerKey> {
    const key = await this.keys.liveKey(slug);
    // Never published, withdrawn and unknown look the same, as in the reader.
    if (!key) throw new AppError('NOT_FOUND', 'This topic is not available.');
    return key;
  }
}
