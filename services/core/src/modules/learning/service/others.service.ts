import { Inject, Injectable } from '@nestjs/common';
import type { OthersAnswered } from '@skillrx/contracts';
import { log } from '../../../platform/log';
import { DOCTOR_STUDY, type DoctorStudy } from '../../../platform/study';
import type { AnswerKey } from '../domain/model';
import { othersOf } from '../domain/others';
import { ATTEMPTS, type Attempts } from '../repository/attempts';

/**
 * How others answered the questions a doctor has answered (R1-271). It goes with the verdict and the topic's state, so
 * the reader has it before the explanation opens; a count that cannot be read is left out, and never fails either.
 */
@Injectable()
export class OthersService {
  constructor(
    @Inject(ATTEMPTS) private readonly attempts: Attempts,
    @Inject(DOCTOR_STUDY) private readonly study: DoctorStudy,
  ) {}

  /** By question id, only those with enough answers. The caller names only questions this doctor has answered. */
  async of(doctorId: string, slug: string, key: AnswerKey, questionIds: readonly string[]): Promise<Record<string, OthersAnswered>> {
    const questions = key.questions.filter((q) => questionIds.includes(q.id));
    if (!questions.length) return {};
    try {
      const { residencyYear } = await this.study.studyOf(doctorId);
      const tallies = await this.attempts.picks(slug, questions, residencyYear);
      return Object.fromEntries(
        questions.flatMap((q) => {
          const others = othersOf(q.options, tallies.filter((t) => t.questionId === q.id), residencyYear);
          return others ? [[q.id, others] as const] : [];
        }),
      );
    } catch {
      log.warn('LEARNING_OTHERS_UNREAD', 'how others answered could not be read', { topicSlug: slug });
      return {};
    }
  }
}
