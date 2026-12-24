import { Inject, Injectable } from '@nestjs/common';
import type {
  AttemptResponse,
  LessonOutcome,
  LessonRun,
  LessonRunResponse,
  ListenPlaceResponse,
  PositionResponse,
  PostAttemptBody,
  PutLessonRunBody,
  PutListenPlaceBody,
  PutPositionBody,
  RecordedAttempt,
  TopicLearningState,
} from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { AnswerKeyService } from '../../content';
import { grade, marksFor, notAfter, onServerClock, stillApplies } from '../domain/grading';
import { lessonRunProblem, runStillFits } from '../domain/lessons';
import type { AnswerKey, StoredAttempt, StoredLessonRun, StoredPosition } from '../domain/model';
import { answerBlock, practiceAllowed, practiceWindowStart } from '../domain/practice';
import { advance, furthestBlock, reachIn } from '../domain/reach';
import { warmupReturns } from '../domain/warmup';
import { ATTEMPTS, type Attempts } from '../repository/attempts';
import { LESSON_RUNS, type LessonRuns } from '../repository/lesson-runs';
import { POSITIONS, type Positions } from '../repository/positions';
import { PROGRESS, type Progress } from '../repository/progress';
import { READING_GATE, type ReadingGate } from '../../../platform/reading';
import { DOCTOR_STUDY, type DoctorStudy } from '../../../platform/study';
import { CardsService } from './cards.service';
import { ConceptStateService } from './concept-state.service';
import { ListenPlaceService } from './listen-place.service';
import { NoteReportsService } from './note-reports.service';
import { OthersService } from './others.service';

const toWire = (a: StoredAttempt): RecordedAttempt => ({
  questionId: a.questionId,
  phase: a.phase,
  chosen: a.chosen,
  confidence: a.confidence,
  source: a.source,
  correct: a.correct,
  counted: a.counted,
  answeredAt: a.answeredAt.toISOString(),
});
const runWire = (r: StoredLessonRun): LessonRun => ({
  blockId: r.blockId,
  stepId: r.stepId,
  outcomes: r.outcomes as Record<string, LessonOutcome>,
  finishedAt: r.finishedAt?.toISOString() ?? null,
});
const positionWire = (p: StoredPosition) => ({ blockId: p.blockId, version: p.topicVersion, at: p.at.toISOString() });
/** The furthest block reached, as a block of the live note (null if none). */
const furthestOf = (key: AnswerKey, p: StoredPosition | null): string | null => furthestBlock(key.blockIds, p);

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
    @Inject(LESSON_RUNS) private readonly runs: LessonRuns,
    @Inject(ConceptStateService) private readonly concepts: ConceptStateService,
    @Inject(ListenPlaceService) private readonly listening: ListenPlaceService,
    @Inject(OthersService) private readonly others: OthersService,
    @Inject(NoteReportsService) private readonly reports: NoteReportsService,
    @Inject(DOCTOR_STUDY) private readonly study: DoctorStudy,
  ) {}

  async state(doctorId: string, slug: string): Promise<TopicLearningState> {
    const key = await this.key(slug);
    const [position, counted, misses, finished, runs, concepts, listening, reported] = await Promise.all([
      this.positions.find(doctorId, slug),
      this.applying(doctorId, slug, key),
      this.attempts.misses(doctorId, slug),
      this.progress.completion(doctorId, slug),
      this.runs.list(doctorId, slug),
      this.concepts.of(doctorId, slug),
      this.listening.resume(doctorId, slug),
      this.reports.reported(doctorId, slug, key.version),
    ]);
    // Only what she has answered in the note: the numbers never come before her own pick (R1-271).
    const others = await this.others.of(doctorId, slug, key, counted.filter((a) => a.phase === 'note').map((a) => a.questionId));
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
      // A run whose lesson or steps a later version changed is no place to resume: the lesson starts again.
      lessons: runs.filter((r) => runStillFits(key, r)).map(runWire),
      // One row per concept of the note read (R1-20b); left out when it has none, or they could not be read.
      ...(concepts?.length ? { concepts } : {}),
      listening,
      others,
      reported,
    };
  }

  /**
   * Save a doctor's run through an active lesson (ADR-0012 §3). A run counts as reading its note (D-39): it is metered
   * like a reading place at the lesson's block, with no extra charge, and refused past the meter's stop (402).
   */
  async saveLessonRun(doctorId: string, slug: string, blockId: string, body: PutLessonRunBody, now = new Date()): Promise<LessonRunResponse> {
    const key = await this.key(slug);
    const problem = lessonRunProblem(key, blockId, body);
    if (problem) throw new AppError('VALIDATION_FAILED', 'That is not a step of this lesson.', [problem]);
    const position = await this.positions.find(doctorId, slug);
    await this.access.record(doctorId, { topicSlug: slug, blockIds: key.blockIds, atBlockId: blockId, furthestBlockId: furthestOf(key, position) }, now);
    const at = onServerClock(new Date(body.at), new Date(body.sentAt), now);
    const stepIds = key.lessons.find((l) => l.blockId === blockId)!.stepIds;
    // When it finished is the server's own time: a device cannot backdate it.
    const run = {
      blockId,
      topicVersion: key.version,
      stepIds: [...stepIds],
      stepId: body.stepId,
      outcomes: body.outcomes,
      finishedAt: body.finished ? now : null,
      at,
    };
    return { run: runWire(await this.runs.save(doctorId, slug, run, now)) };
  }

  /** Where listening stopped (R1-25 P5): ListenPlaceService, against the live key. */
  async saveListenPlace(doctorId: string, slug: string, body: PutListenPlaceBody, now = new Date()): Promise<ListenPlaceResponse> {
    return this.listening.save(doctorId, slug, await this.key(slug), body, now);
  }

  async savePosition(doctorId: string, slug: string, body: PutPositionBody, now = new Date()): Promise<PositionResponse> {
    const key = await this.key(slug);
    if (!key.blockIds.includes(body.blockId))
      throw new AppError('VALIDATION_FAILED', 'That block is not in this note.', [{ path: 'blockId', message: 'not a block of the live version' }]);
    // The meter charges the reading time since its cursor and, at the limit, refuses a place past the later of the
    // block where free time ran out and the furthest block reached: 402 METER_LIMIT, nothing written.
    const before = await this.positions.find(doctorId, slug);
    const verdict = await this.access.record(
      doctorId,
      { topicSlug: slug, blockIds: key.blockIds, atBlockId: body.blockId, furthestBlockId: furthestOf(key, before) },
      now,
    );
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
    if (
      stored.doctorId !== doctorId ||
      stored.topicSlug !== slug ||
      stored.questionId !== body.questionId ||
      stored.phase !== body.phase ||
      stored.chosen !== body.chosen ||
      stored.source !== (body.source ?? 'tap')
    ) {
      log.warn('LEARNING_ATTEMPT_ID_REUSED', 'an attempt id came back with a different answer');
      throw new AppError('CONFLICT', 'That answer id was already used for another answer.');
    }
    // A counted miss or guess makes its card at once (idempotent, so a replay repairs one a crash left unmade).
    if (stored.counted) await this.cards.fromAnswer(doctorId, slug, stored, now);
    const correctOption = stored.correctOption ?? key.questions.find((q) => q.id === stored.questionId)?.correct ?? (stored.correct ? stored.chosen : null);
    if (!correctOption) throw new AppError('NOT_FOUND', 'This question is no longer in the note.');
    const [counted, misses, others] = await Promise.all([
      this.applying(doctorId, slug, key),
      this.attempts.misses(doctorId, slug),
      this.others.of(doctorId, slug, key, stored.phase === 'note' ? [stored.questionId] : []),
    ]);
    const how = others[stored.questionId];
    return { attempt: toWire(stored), correctOption, marks: marksFor(key, counted), misses: misses[body.questionId] ?? 0, ...(how ? { others: how } : {}) };
  }

  private async record(doctorId: string, slug: string, key: AnswerKey, body: PostAttemptBody, now: Date): Promise<StoredAttempt> {
    const g = grade(key, body.questionId, body.phase, body.chosen);
    if (!g.ok) throw new AppError(g.code, g.message);
    // A spoken answer (R1-25 P5) counts like a tap, but only to a check the note's Listen script asks aloud.
    if (body.source === 'voice' && !(await this.listening.spokenCheck(doctorId, slug, key.version, body.questionId)))
      throw new AppError('VALIDATION_FAILED', 'That question is not asked aloud in this note.', [{ path: 'questionId', message: 'not a check of the live Listen script' }]);
    const saved = await this.positions.find(doctorId, slug);
    const atBlockId = answerBlock(key, body.phase, body.questionId);
    // A spoken answer is given while listening, so it is gated by listening's stop rule, as a listen-place save is.
    const listen = body.source === 'voice' ? ({ mode: 'listen', sectionIds: key.sectionIds } as const) : {};
    await this.access.record(doctorId, { topicSlug: slug, blockIds: key.blockIds, atBlockId, furthestBlockId: furthestOf(key, saved), ...listen }, now);
    // A practice answer (the question already has its counted one) is bounded per doctor (domain/practice.ts).
    if (
      (await this.attempts.hasCounted(doctorId, slug, body.questionId, body.phase)) &&
      !practiceAllowed(await this.attempts.practiceSince(doctorId, practiceWindowStart(now)))
    ) {
      log.warn('LEARNING_PRACTICE_RATE_LIMITED', 'too many practice answers in a short time');
      throw new AppError('RATE_LIMITED', 'That is a lot of practice in a few minutes. Take a short break and try again.');
    }
    const { residencyYear } = await this.study.studyOf(doctorId);
    return this.attempts.record({
      id: body.attemptId,
      doctorId,
      topicSlug: slug,
      topicVersion: key.version,
      questionId: body.questionId,
      phase: body.phase,
      chosen: body.chosen,
      confidence: body.confidence,
      source: body.source ?? 'tap',
      correct: g.correct,
      correctOption: g.correctOption,
      residencyYear,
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
