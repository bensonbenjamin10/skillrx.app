import { Inject, Injectable } from '@nestjs/common';
import type { NotificationSettings, PauseBody, PutNotificationsBody } from '@skillrx/contracts';
import { log } from '../../../platform/log';
import { DoctorZoneService, ReminderSettingsService } from '../../path';
import { movedPauseEnd, pauseEnd } from '../domain/pause';
import { DEFAULT_NUDGES, NUDGE_SETTINGS, type NudgeSettingsPatch, type NudgeSettingsStore } from '../repository/nudge-settings';

/**
 * Me → Notifications (R1-212): the daily reminder (path keeps its time and channels), comeback and wins, the pause.
 * Saving stamps what she switched off, for the report's "switched off". After a STOP the WhatsApp channel stays off
 * here: only her START reply brings it back (Twilio holds the opt-out until then; review M2).
 */
@Injectable()
export class NotificationsService {
  constructor(
    @Inject(NUDGE_SETTINGS) private readonly settings: NudgeSettingsStore,
    @Inject(ReminderSettingsService) private readonly reminders: ReminderSettingsService,
    @Inject(DoctorZoneService) private readonly zones: DoctorZoneService,
  ) {}

  async get(doctorId: string, now = new Date()): Promise<NotificationSettings> {
    const [reminder, s] = await Promise.all([this.reminders.get(doctorId), this.mine(doctorId)]);
    const paused = s.pausedUntil && s.pausedUntil > now ? s.pausedUntil.toISOString() : null;
    return { reminder, comeback: s.comeback, wins: s.wins, pausedUntil: paused, whatsappStopped: s.whatsappStopped };
  }

  async save(doctorId: string, body: PutNotificationsBody, now = new Date()): Promise<NotificationSettings> {
    const before = await this.mine(doctorId);
    const patch: NudgeSettingsPatch = {};
    if (body.reminder) {
      const was = await this.reminders.get(doctorId);
      const asked = 'off' in body.reminder || !before.whatsappStopped ? body.reminder : { ...body.reminder, whatsapp: false };
      const next = await this.reminders.set(doctorId, asked, now);
      if (was && !next) patch.reminderOffAt = now;
      if (next) patch.reminderOffAt = null;
      // Paused, and the reminder moved: the pause ends at the new time on the day it was to end (review M1).
      const changed = next && (!was || was.time !== next.time || was.timezone !== next.timezone);
      if (changed && before.pausedUntil && before.pausedUntil > now) patch.pausedUntil = movedPauseEnd(before.pausedUntil, next.timezone, next.time);
    }
    if (body.comeback !== undefined && body.comeback !== before.comeback) {
      patch.comeback = body.comeback;
      patch.comebackOffAt = body.comeback ? null : now;
    }
    if (body.wins !== undefined && body.wins !== before.wins) {
      patch.wins = body.wins;
      patch.winsOffAt = body.wins ? null : now;
    }
    if (Object.keys(patch).length) await this.settings.save(doctorId, patch, now);
    log.info('NUDGE_SETTINGS_SAVED', 'notifications saved', { doctorId, reminderOff: patch.reminderOffAt instanceof Date, comeback: patch.comeback ?? null, wins: patch.wins ?? null });
    return this.get(doctorId, now);
  }

  async pause(doctorId: string, body: PauseBody, now = new Date()): Promise<NotificationSettings> {
    // Ends at her reminder time, the first one a day (or week) away; with no reminder, on the hour (design pass P1).
    const reminder = await this.reminders.get(doctorId);
    const until = pauseEnd(now, body.for, reminder?.timezone ?? (await this.zones.zoneOf(doctorId)), reminder?.time ?? null);
    await this.settings.save(doctorId, { pausedUntil: until }, now);
    log.info('NUDGE_PAUSED', 'nudges paused', { doctorId, for: body.for, until: until.toISOString() });
    return this.get(doctorId, now);
  }

  async resume(doctorId: string, now = new Date()): Promise<NotificationSettings> {
    await this.settings.save(doctorId, { pausedUntil: null }, now);
    log.info('NUDGE_RESUMED', 'nudges resumed', { doctorId });
    return this.get(doctorId, now);
  }

  private async mine(doctorId: string) {
    return (await this.settings.of([doctorId])).get(doctorId) ?? DEFAULT_NUDGES;
  }
}
