import { Inject, Injectable } from '@nestjs/common';
import { indiaToday, type GoalHistoryResponse, type SwitchBody, type SwitchPreviewResponse } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { ProgressService } from '../../learning';
import { applyUpdate, current } from '../domain/profile';
import { goalOf, NOT_FINISHED, sameGoal } from '../domain/switch';
import { GOAL_HISTORY, PROFILES, REMINDERS, type GoalHistory, type Profiles, type Reminders } from '../repository/profiles';
import { ProfileService } from './profile.service';
import { TodayService } from './today.service';

const HISTORY_LIMIT = 20;

/**
 * Switching stage or goal (spine step 14, R1-10). The switch itself is a save of the goal (`PUT /v1/path/profile`,
 * which re-plans and records it); this service shows what a switch would do before the doctor confirms, writing
 * nothing, and reads the history of switches.
 */
@Injectable()
export class SwitchService {
  constructor(
    @Inject(PROFILES) private readonly profiles: Profiles,
    @Inject(REMINDERS) private readonly reminders: Reminders,
    @Inject(GOAL_HISTORY) private readonly goals: GoalHistory,
    @Inject(ProfileService) private readonly profileService: ProfileService,
    @Inject(TodayService) private readonly todayService: TodayService,
    @Inject(ProgressService) private readonly progress: ProgressService,
  ) {}

  /**
   * The goal as the server would keep it after `body` (the same rules and refusals as onboarding, and a complete goal
   * whose date has not passed), Today re-planned from now, and the finished topics that stay finished. Nothing saved.
   */
  async preview(doctorId: string, body: SwitchBody, now = new Date()): Promise<SwitchPreviewResponse> {
    const stored = await this.profiles.find(doctorId);
    if (!stored?.completedAt) throw new AppError('VALIDATION_FAILED', NOT_FINISHED);
    const view = this.profileService.view;
    const today = indiaToday(now);
    const u = applyUpdate(stored, { ...body, complete: true }, view, today, now);
    if (!u.ok) throw new AppError('VALIDATION_FAILED', u.message);
    const changed = !sameGoal(goalOf(current(stored, view, today)), goalOf(u.state));
    const [settings, finished] = await Promise.all([this.reminders.settings(doctorId), this.progress.finished(doctorId)]);
    // Unchanged, Today is the saved plan's; changed, the plan re-starts now.
    const start = changed ? now : (stored.planStartedAt ?? stored.completedAt);
    const [profile, plan] = await Promise.all([
      this.profileService.toWire(u.state, settings, now),
      this.todayService.todayFor(doctorId, u.state, start, settings, now),
    ]);
    return { profile, changed, today: plan, topicsKept: finished.length };
  }

  async history(doctorId: string): Promise<GoalHistoryResponse> {
    return { changes: await this.goals.history(doctorId, HISTORY_LIMIT) };
  }
}
