import { Inject, Injectable } from '@nestjs/common';
import type { ClearWeeksBody, PutWeeksBody, WeeksResponse, WeeksWritten } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { firstMockFrom } from '../domain/preview';
import { NOT_FINISHED } from '../domain/switch';
import { daysClearLeaves, decideWrite, firstNow, freeOf, settingsOf, type StoredWeeks, type WeeksContext, type WeeksWrite } from '../domain/weeks';
import { optionsOf, yourWeeksOf } from '../domain/weeks-view';
import { PLAN_SETTINGS, type PlanSettings } from '../repository/plan-settings';
import { LaidPlanService } from './laid-plan.service';
import { TasterService } from './taster.service';

/**
 * "Your weeks" (Plan with Rx, ADR-0018; spine step 14's neighbour: the doctor bends the plan to their weeks). Reads
 * the doctor's set days and what they asked to read first, with what the guided questions can offer, and applies a
 * change the doctor confirmed. Nothing here proposes a change: the app does, from the doctor's answers.
 */
@Injectable()
export class WeeksService {
  constructor(
    @Inject(PLAN_SETTINGS) private readonly settings: PlanSettings,
    @Inject(LaidPlanService) private readonly plans: LaidPlanService,
    @Inject(TasterService) private readonly taster: TasterService,
  ) {}

  /** Null until onboarding is finished, and while the saved goal cannot be planned (as Today's). */
  async get(doctorId: string, now = new Date()): Promise<WeeksResponse> {
    const mine = await this.plans.saved(doctorId, now);
    if (!mine) return { weeks: null };
    const [laid, context] = await Promise.all([this.plans.lay(doctorId, mine.goal, mine.when), this.plans.context(doctorId, mine.goal, mine.when)]);
    const { kept, topics } = laid.weeks;
    const settings = settingsOf(kept, context);
    const mock = firstMockFrom(mine.when.start, mine.goal.targetDate);
    // The path's order, as the plan has it today: what the doctor reads next comes first.
    const order = new Map(laid.plan.queue.map((t, n) => [t.slug, n] as const));
    const inOrder = [...topics].sort((a, b) => (order.get(a.slug) ?? 0) - (order.get(b.slug) ?? 0));
    return {
      weeks: {
        yourWeeks: yourWeeksOf(settings, kept, topics, { today: context.today, dailyMinutes: context.dailyMinutes, free: freeOf(context) }),
        settings,
        version: kept.version,
        options: optionsOf({
          context,
          dailyMinutes: mine.goal.dailyMinutes,
          freeMinutesPerDay: context.freeMinutesPerDay,
          firstMock: mock > context.today && mock < mine.goal.targetDate ? mock : null,
          topics: inOrder,
          tasterSlug: this.taster.slug(),
        }),
      },
    };
  }

  /** Applies the settings the doctor confirmed (see `decideWrite` for the order of its refusals). */
  put(doctorId: string, body: PutWeeksBody, now = new Date()): Promise<WeeksWritten> {
    return this.write(doctorId, () => body, now);
  }

  /**
   * Clears the set days from tomorrow on; what is first stays, and so does a day cut to the daily time (the Path's
   * sentence, where Clear sits, does not count it; see `daysClearLeaves`).
   */
  clear(doctorId: string, body: ClearWeeksBody, now = new Date()): Promise<WeeksWritten> {
    return this.write(doctorId, (kept, context) => ({ settings: { days: daysClearLeaves(kept, context), first: firstNow(kept) }, version: body.version }), now);
  }

  private async write(doctorId: string, asked: (kept: StoredWeeks, context: WeeksContext) => WeeksWrite, now: Date): Promise<WeeksWritten> {
    const mine = await this.plans.saved(doctorId, now);
    if (!mine) throw new AppError('VALIDATION_FAILED', NOT_FINISHED);
    // The map and the doctor's allowance are read before the lock; a switch of goal in between moves the version,
    // so a write decided on an older goal is refused as PLAN_CHANGED.
    const [laid, context] = await Promise.all([this.plans.lay(doctorId, mine.goal, mine.when), this.plans.context(doctorId, mine.goal, mine.when)]);
    const outcome = await this.settings.update(
      doctorId,
      (kept) => {
        const decided = decideWrite(kept, asked(kept, context), context, laid.weeks.topics);
        return { write: decided.ok ? decided.write : null, result: decided };
      },
      now,
    );
    if (!outcome) throw new AppError('VALIDATION_FAILED', NOT_FINISHED);
    if (!outcome.ok) {
      log.info('WEEKS_WRITE_REFUSED', 'a change to a doctor’s weeks was refused', { code: outcome.code });
      throw new AppError(outcome.code, outcome.message);
    }
    if (outcome.write) log.info('WEEKS_CHANGED', 'a doctor changed their weeks', { version: outcome.kept.version, days: outcome.settings.days.length, first: outcome.settings.first?.kind ?? null });
    return {
      yourWeeks: yourWeeksOf(outcome.settings, outcome.kept, laid.weeks.topics, { today: context.today, dailyMinutes: context.dailyMinutes, free: freeOf(context) }),
      settings: outcome.settings,
      version: outcome.kept.version,
      previous: outcome.previous,
      skipped: outcome.skipped,
    };
  }
}
