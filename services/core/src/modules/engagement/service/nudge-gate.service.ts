import { Inject, Injectable } from '@nestjs/common';
import { StudyActivityService } from '../../learning';
import { DaysOffService } from '../../path';
import { awayDays, AWAY_STOP_DAYS, daysSince, lastSeen, reminderStopped } from '../domain/away';
import { NUDGE_SETTINGS, type NudgeSettingsStore } from '../repository/nudge-settings';

/** A doctor's nudge due on a reading day, as the gate needs it. */
export interface GateItem {
  doctorId: string;
  /** The doctor's zone (path's, the reminder's own). */
  timezone: string;
  readingDay: string;
  dueAt: Date;
  /** When the doctor last set the reminder in the app: a moment she was seen. */
  setAt: Date | null;
}

/** Days off are read for at most this many doctors at once (one small read each). */
const PARALLEL = 4;

/**
 * The rules every nudge passes before it is sent (R1-211, lean plan rules 4 and "Pause"): nothing that falls inside a
 * pause, and no daily reminder after 7 days away until she opens the app again. Reads engagement's own settings,
 * learning's study moments and path's days off through their services.
 */
@Injectable()
export class NudgeGate {
  constructor(
    @Inject(NUDGE_SETTINGS) private readonly settings: NudgeSettingsStore,
    @Inject(StudyActivityService) private readonly activity: StudyActivityService,
    @Inject(DaysOffService) private readonly daysOff: DaysOffService,
  ) {}

  /** The items whose due moment is not inside the doctor's pause. A pause lifted later lets the late window send. */
  async unpaused<T extends { dueAt: Date }>(items: readonly T[], doctorOf: (t: T) => string): Promise<T[]> {
    if (!items.length) return [];
    const s = await this.settings.of(items.map(doctorOf));
    return items.filter((i) => {
      const until = s.get(doctorOf(i))?.pausedUntil;
      return !until || until.getTime() <= i.dueAt.getTime();
    });
  }

  /** The doctors among these who replied STOP to the WhatsApp reminder and have not replied START (R1-212). */
  async whatsappStopped(doctorIds: readonly string[]): Promise<Set<string>> {
    if (!doctorIds.length) return new Set();
    const s = await this.settings.of(doctorIds);
    return new Set(doctorIds.filter((id) => s.get(id)?.whatsappStopped));
  }

  /**
   * The doctors among these who have been away more than 7 days on their reading day: not seen studying, opening the
   * app or setting the reminder since, days they set off not counted. Days off are read only for a doctor last seen
   * more than 7 days ago. Learning is asked only about doctors not seen opening the app or setting the reminder in
   * the last 7 days, so most doctors cost one read of engagement's own row.
   */
  async away(items: readonly GateItem[]): Promise<Set<string>> {
    if (!items.length) return new Set();
    // Seen recently opening the app or setting the reminder: not away, and learning is not asked about her.
    const s = await this.settings.of(items.map((i) => i.doctorId));
    const unseen = items.filter((i) => {
      const inApp = lastSeen(s.get(i.doctorId)?.lastOpenAt, i.setAt);
      return !inApp || daysSince(inApp, i.timezone, i.readingDay) > AWAY_STOP_DAYS;
    });
    if (!unseen.length) return new Set();
    const active = await this.activity.lastActive(unseen.map((i) => i.doctorId));
    const maybe = unseen.flatMap((i) => {
      const seen = lastSeen(active.get(i.doctorId), s.get(i.doctorId)?.lastOpenAt, i.setAt);
      return daysSince(seen, i.timezone, i.readingDay) > AWAY_STOP_DAYS ? [{ i, seen }] : [];
    });
    const out = new Set<string>();
    for (let n = 0; n < maybe.length; n += PARALLEL)
      await Promise.all(
        maybe.slice(n, n + PARALLEL).map(async ({ i, seen }) => {
          if (reminderStopped(awayDays(seen, i.timezone, i.readingDay, await this.daysOff.offDates(i.doctorId)))) out.add(i.doctorId);
        }),
      );
    return out;
  }
}
