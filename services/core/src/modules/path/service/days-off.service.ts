import { Inject, Injectable } from '@nestjs/common';
import { offDates } from '../domain/weeks';
import { PLAN_SETTINGS, type PlanSettings } from '../repository/plan-settings';

/**
 * The days a doctor set off (Your weeks, ADR-0018), past and ahead, for engagement's "away" rule (R1-211): a planned
 * day off never counts as a day away. Reads the kept settings only; nothing is planned.
 */
@Injectable()
export class DaysOffService {
  constructor(@Inject(PLAN_SETTINGS) private readonly settings: PlanSettings) {}

  async offDates(doctorId: string): Promise<Set<string>> {
    return offDates(await this.settings.find(doctorId));
  }
}
