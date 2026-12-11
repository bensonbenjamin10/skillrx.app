import { Inject, Injectable } from '@nestjs/common';
import type { AttemptResponse, PositionResponse, PostAttemptBody, PutPositionBody, RecordedAttempt, TopicLearningState } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { AnswerKeyService } from '../../content';
import { grade, marksFor, notAfter, onServerClock, stillApplies } from '../domain/grading';
import type { AnswerKey, StoredAttempt, StoredPosition } from '../domain/model';
import { answerBlock, practiceAllowed, practiceWindowStart } from '../domain/practice';
import { advance, reachIn } from '../domain/reach';
import { warmupReturns } from '../domain/warmup';
import { ATTEMPTS, type Attempts } from '../repository/attempts';
import { POSITIONS, type Positions } from '../repository/positions';
import { PROGRESS, type Progress } from '../repository/progress';
import { READING_GATE, type ReadingGate } from '../../../platform/reading';
import { CardsService } from './cards.service';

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
/** The furthest block reached, as a block of the live note (null if none). */
const furthestOf = (key: AnswerKey, p: StoredPosition | null): string | null => {
  const r = reachIn(key.blockIds, p?.furthestBlockId ?? null, p?.blockId ?? null, null);
  return r.index < 0 ? null : key.blockIds[r.index]!;
};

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
    @Inject(PROGRESS) private readonly progress: Progress,
    @Inject(READING_GATE) private readonly access: ReadingGate,
    @Inject(CardsService) private readonly cards: CardsService,
  ) {}

  async state(doctorId: string, slug: string): Promise<TopicLearningState> {
    const key = await this.key(slug);
    const [position, counted, misses, finished] = await Promise.all([
      this.positions.find(doctorId, slug),
      this.applying(doctorId, slug, key),
      this.attempts.misses(doctorId, slug),
      this.progress.completion(doctorId, slug),
    ]);
    return {
      slug,
      version: key.version,
      // A block a later version removed is no place to resume: start at the top.
      position: position && key.blockIds.includes(position.blockId) ? positionWire(position) : null,
      attempts: counted.map(toWire),
      marks: marksFor(key, counted),
      misses,
      completedAt: finished?.completedAt.toISOString() ?? null,
      furthestBlockId: furthestOf(key, position),
      warmupReturns: warmupReturns(key, counted),
    };
  }

  async savePosition(doctorId: string, slug: string, body: PutPositionBody, now = new Date()): Promise<PositionResponse> {
    const key = await this.key(slug);
    if (!key.blockIds.includes(body.blockId)) throw new AppError('VALIDATION_FAILED', 'That block is not in this note.', [{ path: 'blockId', message: 'not a block of the live version' }]);
    // The meter charges the reading time since its cursor and, at the limit, refuses a place past the later of the
    // block where free time ran out and the furthest block reached: 402 METER_LIMIT, nothing written.
    const before = await this.positions.find(doctorId, slug);
    const verdict = await this.access.record(doctorId, { topicSlug: slug, blockIds: key.blockIds, atBlockId: body.blockId, furthestBlockId: furthestOf(key, before) }, now);
    // Last write wins by when the block was seen in server time: each device's clock is corrected by its own skew.
    const at = onServerClock(new Date(body.at), new Date(body.sentAt), now);
    const saved = await this.positions.save(doctorId, slug, { blockId: body.blockId, topicVersion: key.version, at }, now);
    // Reach never moves back, and for a metered doctor it cannot jump ahead of the clock (domain/reach.ts).
    const prev = reachIn(key.blockIds, before?.furthestBlockId ?? null, before?.blockId ?? null, before?.furthestAt ?? null);
    const next = advance(prev, key.blockIds.indexOf(body.blockId), now, verdict.metered);
    if (next !== prev && next.at) await this.positions.reach(doctorId, slug, key.blockIds[next.index]!, next.at);
    return { position: positionWire(saved), furthestBlockId: next.index < 0 ? null : key.blockIds[next.index]! };
  }

  async answer(doctorId: string, slug: string, body: PostAttemptBody, now = new Date()): Promise<AttemptResponse> {
    const key = await this.key(slug);
    // A replay (a retry after a lost response, a later sync) gets the verdict it was given, graded against the key of
    // its day, even if the question has since left the note.
    const stored = (await this.attempts.byId(body.attemptId)) ?? (await this.record(doctorId, slug, key, body, now));
    // The id is the app's: one already used by someone else, or for a different answer, is never adopted.
    if (stored.doctorId !== doctorId || stored.topicSlug !== slug || stored.questionId !== body.questionId || stored.phase !== body.phase || stored.chosen !== body.chosen) {
      log.warn('LEARNING_ATTEMPT_ID_REUSED', 'an attempt id came back with a different answer');
      throw new AppError('CONFLICT', 'That answer id was already used for another answer.');
    }
    // A counted miss or guess makes its card at once (idempotent, so a replay repairs one a crash left unmade).
    if (stored.counted) await this.cards.fromAnswer(doctorId, slug, stored, now);
    const correctOption = stored.correctOption ?? key.questions.find((q) => q.id === stored.questionId)?.correct ?? (stored.correct ? stored.chosen : null);
    if (!correctOption) throw new AppError('NOT_FOUND', 'This question is no longer in the note.');
    const [counted, misses] = await Promise.all([this.applying(doctorId, slug, key), this.attempts.misses(doctorId, slug)]);
    return { attempt: toWire(stored), correctOption, marks: marksFor(key, counted), misses: misses[body.questionId] ?? 0 };
  }

  private async record(doctorId: string, slug: string, key: AnswerKey, body: PostAttemptBody, now: Date): Promise<StoredAttempt> {
    const g = grade(key, body.questionId, body.phase, body.chosen);
    if (!g.ok) throw new AppError(g.code, g.message);
    const saved = await this.positions.find(doctorId, slug);
    const atBlockId = answerBlock(key, body.phase, body.questionId);
    await this.access.record(doctorId, { topicSlug: slug, blockIds: key.blockIds, atBlockId, furthestBlockId: furthestOf(key, saved) }, now);
    // A practice answer (the question already has its counted one) is bounded per doctor (domain/practice.ts).
    if ((await this.attempts.hasCounted(doctorId, slug, body.questionId, body.phase)) && !practiceAllowed(await this.attempts.practiceSince(doctorId, practiceWindowStart(now)))) {
      log.warn('LEARNING_PRACTICE_RATE_LIMITED', 'too many practice answers in a short time');
      throw new AppError('RATE_LIMITED', 'That is a lot of practice in a few minutes. Take a short break and try again.');
    }
    return this.attempts.record({
      id: body.attemptId,
      doctorId,
      topicSlug: slug,
      topicVersion: key.version,
      questionId: body.questionId,
      phase: body.phase,
      chosen: body.chosen,
      confidence: body.confidence,
      correct: g.correct,
      correctOption: g.correctOption,
      answeredAt: notAfter(body.answeredAt ? new Date(body.answeredAt) : now, now),
    });
  }

  /** The counted answers, any version, whose question is still in the live note with the same answer. */
  private async applying(doctorId: string, slug: string, key: AnswerKey): Promise<StoredAttempt[]> {
    return stillApplies(key, await this.attempts.counted(doctorId, slug));
  }

  private async key(slug: string): Promise<AnswerKey> {
    const key = await this.keys.liveKey(slug);
    // Never published, withdrawn and unknown look the same, as in the reader.
    if (!key) throw new AppError('NOT_FOUND', 'This topic is not available.');
    return key;
  }
}
