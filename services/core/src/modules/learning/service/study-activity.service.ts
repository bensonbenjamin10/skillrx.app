import { Inject, Injectable } from '@nestjs/common';
import { STUDY_ACTIVITY, type StudyActivity } from '../repository/study-activity';

/**
 * When doctors last studied, read by engagement for its nudges (R1-211: "away" days, and "studied within 6 hours" of a
 * message). Reading, listening, an active lesson's step, a question answered and a recall card rated all count, so a
 * recall-only day is never "away". Engagement reads this, never learning's tables.
 */
@Injectable()
export class StudyActivityService {
  constructor(@Inject(STUDY_ACTIVITY) private readonly activity: StudyActivity) {}

  /** Each doctor's latest study moment (a doctor who never studied is left out). */
  lastActive(doctorIds: readonly string[]): Promise<Map<string, Date>> {
    return doctorIds.length ? this.activity.lastActive(doctorIds) : Promise.resolve(new Map());
  }
}
