import { Inject, Injectable } from '@nestjs/common';
import type { PreviewWeeksBody, WeeksPreviewResponse } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { firstMockFrom } from '../domain/preview';
import { NOT_FINISHED } from '../domain/switch';
import { previewOf } from '../domain/weeks-preview';
import { LaidPlanService } from './laid-plan.service';

/**
 * The preview of a change to "Your weeks" (Plan with Rx, ADR-0018; spine step 14's neighbour: the doctor sees what
 * would move before they apply). Reads the doctor's plan once and lays it again over the proposal, with the same
 * planner and the same notes and finishes. Writes nothing.
 */
@Injectable()
export class WeeksPreviewService {
  constructor(@Inject(LaidPlanService) private readonly plans: LaidPlanService) {}

  async preview(doctorId: string, body: PreviewWeeksBody, now = new Date()): Promise<WeeksPreviewResponse> {
    const mine = await this.plans.saved(doctorId, now);
    if (!mine) throw new AppError('VALIDATION_FAILED', NOT_FINISHED);
    const { goal, when } = mine;
    const [laid, context] = await Promise.all([this.plans.lay(doctorId, goal, when), this.plans.context(doctorId, goal, when)]);
    const { kept, topics } = laid.weeks;
    // Both plans are laid at the limit that holds for the doctor now, so they differ only by the proposal.
    const lay = (s: typeof kept) => this.plans.over(laid, goal, when, s, context.limit);
    const mock = firstMockFrom(when.start, goal.targetDate);
    const step = body.step ?? 'final';
    const outcome = previewOf(
      { settings: body.settings, step, days: body.days ?? null, occasion: body.occasion ?? null },
      { kept, context, topics, before: lay(kept), lay, firstMock: mock > when.today && mock < goal.targetDate ? mock : null, exam: { name: goal.exam.name, date: goal.targetDate } },
    );
    if (!outcome.ok) {
      log.info('WEEKS_PREVIEW_REFUSED', 'a preview of a change to a doctor’s weeks was refused', { code: outcome.code });
      throw new AppError(outcome.code, outcome.message);
    }
    const p = outcome.preview;
    log.info('WEEKS_PREVIEWED', 'a doctor saw what a change to their weeks would do', { step, changed: p.changed, reason: p.reason, moves: p.movesSummary?.count ?? 0, alternative: p.alternative !== null });
    return { preview: p };
  }
}
