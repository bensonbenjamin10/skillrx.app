import { Inject, Injectable } from '@nestjs/common';
import { canonicalTimeZone, INDIA_TIME_ZONE, indiaToday, isTimeZone, readingDate, type PathProfile, type PathProfileResponse, type PutReminderBody, type ReminderResponse, type UpdatePathProfileBody } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { CatalogueService } from '../../curriculum';
import { ProgressService } from '../../learning';
import { previewFor } from '../domain/preview';
import { applyUpdate, current, stepOf, type CatalogueView, type ProfileState } from '../domain/profile';
import { NOT_FINISHED, switchOf } from '../domain/switch';
import { afterSwitch, withDailyWas } from '../domain/weeks';
import type { WeeksEffect } from '../repository/plan-settings';
import { PROFILES, REMINDERS, type Profiles, type Reminders, type ReminderSettings } from '../repository/profiles';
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
    @Inject(ProgressService) private readonly progress: ProgressService,
  ) {
    const c = this.catalogue;
    this.view = {
      segment: (id) => c.segment(id),
      stageOpen: (id) => c.stageOpen(id),
      specialtyExists: (id) => c.specialty(id) !== null,
      examName: (id) => c.exam(id)?.name ?? null,
      usualDate: (examId, today, year) => c.usualDate(examId, today, year),
      defaultSpecialtyId: c.defaultSpecialtyId(),
    };
  }

  async get(doctorId: string, now = new Date()): Promise<PathProfileResponse> {
    // Read as it stands today: a calendar date that has passed moves to the next sitting, an unknown answer is unset.
    // Not written back; the next save writes it under the row lock.
    const [s, settings] = await Promise.all([this.profiles.find(doctorId), this.reminders.settings(doctorId)]);
    return { profile: s ? await this.toWire(current(s, this.view, indiaToday(now)), settings, now) : null };
  }

  /**
   * Saves answers. On a finished profile every save must leave a whole goal with a date not passed (`applyUpdate`),
   * and a save that changes what the plan is aimed at is a switch (spine step 14, R1-10): under the profile's row lock
   * the topics finished on the plan being left are counted, the plan re-starts and the change is recorded. A change of
   * daily time alone re-lays the same plan from its own start and records nothing.
   */
  async update(doctorId: string, given: UpdatePathProfileBody, now = new Date()): Promise<PathProfileResponse> {
    const { timezone: zone, ...body } = given;
    const timezone = zone === undefined ? undefined : knownZone(zone);
    const today = indiaToday(now);
    const r = await this.profiles.update(
      doctorId,
      async (stored) => {
        const u = applyUpdate(stored, body, this.view, today, now);
        if (!u.ok) return { ok: false as const, refusal: u.message };
        const before = stored && current(stored, this.view, today);
        const sw = switchOf(before, u.state);
        const weeks = before?.completedAt ? await this.weeksEffect(doctorId, before, u.state, sw !== null, timezone ?? null, now) : null;
        if (!sw) return { ok: true as const, state: u.state, weeks };
        const finished = await this.progress.finished(doctorId);
        const topicsFinished = finished.filter((f) => f.completedAt >= sw.since).length;
        return { ok: true as const, state: u.state, change: { from: sw.from, to: sw.to, topicsFinished }, weeks };
      },
      now,
    );
    if (!r.ok) throw new AppError('VALIDATION_FAILED', r.refusal);
    if (timezone) await this.reminders.setTimezone(doctorId, timezone, now);
    return { profile: await this.toWire(r.state, await this.reminders.settings(doctorId), now) };
  }

  /**
   * What a finished doctor's save does to their "Your weeks" settings (ADR-0018), on their reading day: a new daily
   * time is recorded as it was for the days gone by, so those days are judged by what Today asked on them; a switch
   * drops what was first and the set days after the new exam date. Either moves the version, so a change to the
   * weeks shown before the save cannot land after it, and forgets the settings kept for Undo: the version they
   * belonged to is gone. Null: the save changes neither.
   */
  private async weeksEffect(doctorId: string, before: ProfileState, after: ProfileState, switched: boolean, zone: string | null, now: Date): Promise<WeeksEffect | null> {
    const dailyWas = before.dailyMinutes && after.dailyMinutes !== before.dailyMinutes ? before.dailyMinutes : null;
    if (!switched && !dailyWas) return null;
    const day = readingDate(now, zone ?? (await this.reminders.settings(doctorId)).timezone ?? INDIA_TIME_ZONE);
    return (kept) => {
      const recorded = dailyWas ? withDailyWas(kept, day, dailyWas) : kept;
      return switched ? afterSwitch(recorded, day, after.targetDate ?? day) : { ...recorded, previous: null, version: recorded.version + 1 };
    };
  }

  /**
   * The daily reminder (spine step 9), set after the first win and changed or turned off from Me. Needs a finished
   * setup and a time zone we know. Off clears the time and channels and keeps the zone.
   */
  async setReminder(doctorId: string, given: PutReminderBody, now = new Date()): Promise<ReminderResponse> {
    if ('off' in given) {
      if (!(await this.reminders.clearReminder(doctorId, now))) throw new AppError('VALIDATION_FAILED', NOT_FINISHED);
      return { reminder: null };
    }
    const body = { ...given, timezone: knownZone(given.timezone) };
    if (!(await this.reminders.setReminder(doctorId, body, now))) throw new AppError('VALIDATION_FAILED', NOT_FINISHED);
    return { reminder: body };
  }

  async toWire(s: ProfileState, { reminder, timezone }: ReminderSettings, now: Date): Promise<PathProfile> {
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
      preview: pass && s.targetDate && s.dailyMinutes ? previewFor(readingDate(now, timezone ?? INDIA_TIME_ZONE), s.targetDate, s.dailyMinutes, pass.minutes, pass.provisional) : null,
      reminder,
      timezone,
    };
  }
}

/** A device's zone under its current name (a browser in India reports "Asia/Calcutta"), or a refusal if unknown. */
function knownZone(given: string): string {
  const tz = canonicalTimeZone(given);
  if (!isTimeZone(tz)) throw new AppError('VALIDATION_FAILED', 'timezone: not a time zone this server knows', [{ path: 'timezone', message: 'not a known IANA time zone' }]);
  return tz;
}
