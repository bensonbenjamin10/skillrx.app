import { Inject, Injectable } from '@nestjs/common';
import { canonicalTimeZone, indiaToday, isTimeZone, type PathProfile, type PathProfileResponse, type Reminder, type ReminderResponse, type UpdatePathProfileBody } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { CatalogueService } from '../../curriculum';
import { previewFor } from '../domain/preview';
import { applyUpdate, current, stepOf, type CatalogueView, type ProfileState } from '../domain/profile';
import { PROFILES, REMINDERS, type Profiles, type Reminders } from '../repository/profiles';
import { PlanSources } from './plan-sources.service';

/** The doctor's goal: where they stand, what they aim for, by when, and how long a day. Spine steps 4–7. */
@Injectable()
export class ProfileService {
  readonly view: CatalogueView;

  constructor(
    @Inject(PROFILES) private readonly profiles: Profiles,
    @Inject(REMINDERS) private readonly reminders: Reminders,
    @Inject(CatalogueService) private readonly catalogue: CatalogueService,
    @Inject(PlanSources) private readonly sources: PlanSources,
  ) {
    const c = this.catalogue;
    this.view = {
      segment: (id) => c.segment(id),
      specialtyExists: (id) => c.specialty(id) !== null,
      examName: (id) => c.exam(id)?.name ?? null,
      usualDate: (examId, today, year) => c.usualDate(examId, today, year),
      defaultSpecialtyId: c.defaultSpecialtyId(),
    };
  }

  async get(doctorId: string, now = new Date()): Promise<PathProfileResponse> {
    // Read as it stands today: a calendar date that has passed moves to the next sitting, an unknown answer is unset.
    // Not written back; the next save writes it under the row lock.
    const [s, reminder] = await Promise.all([this.profiles.find(doctorId), this.reminders.reminder(doctorId)]);
    return { profile: s ? await this.toWire(current(s, this.view, indiaToday(now)), reminder, now) : null };
  }

  async update(doctorId: string, body: UpdatePathProfileBody, now = new Date()): Promise<PathProfileResponse> {
    const today = indiaToday(now);
    const r = await this.profiles.update(
      doctorId,
      (current) => {
        const u = applyUpdate(current, body, this.view, today, now);
        return u.ok ? u : { ok: false as const, refusal: u.message };
      },
      now,
    );
    if (!r.ok) throw new AppError('VALIDATION_FAILED', r.refusal);
    return { profile: await this.toWire(r.state, await this.reminders.reminder(doctorId), now) };
  }

  /** The daily reminder (spine step 9), set after the first win. Needs a finished setup and a time zone we know. */
  async setReminder(doctorId: string, given: Reminder, now = new Date()): Promise<ReminderResponse> {
    // Stored under its current name: a browser in India reports "Asia/Calcutta".
    const body = { ...given, timezone: canonicalTimeZone(given.timezone) };
    if (!isTimeZone(body.timezone))
      throw new AppError('VALIDATION_FAILED', 'timezone: not a time zone this server knows', [{ path: 'timezone', message: 'not a known IANA time zone' }]);
    if (!(await this.reminders.setReminder(doctorId, body, now))) throw new AppError('VALIDATION_FAILED', 'Finish setting up your path first.');
    return { reminder: body };
  }

  private async toWire(s: ProfileState, reminder: Reminder | null, now: Date): Promise<PathProfile> {
    // The preview's pass is the live notes' minutes at the doctor's depth (the planner's), or the curriculum's plan.
    const pass = s.segment && s.targetDate && s.dailyMinutes ? await this.sources.pass(s.specialtyId, s.segment) : null;
    return {
      segment: s.segment,
      residencyYear: s.residencyYear,
      specialtyId: s.specialtyId,
      examId: s.examId,
      targetDate: s.targetDate,
      targetDateSetBy: s.targetDateSetBy,
      dailyMinutes: s.dailyMinutes,
      textbook: s.segment ? this.catalogue.textbook(s.specialtyId) : null,
      step: stepOf(s),
      completedAt: s.completedAt?.toISOString() ?? null,
      preview: pass && s.targetDate && s.dailyMinutes ? previewFor(indiaToday(now), s.targetDate, s.dailyMinutes, pass.minutes, pass.provisional) : null,
      reminder,
    };
  }
}
