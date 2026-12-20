import { Inject, Injectable } from '@nestjs/common';
import { StudyActivityService } from '../../learning';
import { DaysOffService } from '../../path';
import { awayDays, daysSince, lastSeen } from '../domain/away';
import { COMEBACK_DAYS } from '../domain/nudge';
import { DEFAULT_NUDGES, NUDGE_SETTINGS, type NudgeSettings, type NudgeSettingsStore } from '../repository/nudge-settings';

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

/** Fewer days away than this need no count: no rule looks at them (the first comeback is on day 3). */
const COUNT_FROM = Math.min(...COMEBACK_DAYS);
/** Days off are read for at most this many doctors at once (one small read each). */
const PARALLEL = 4;

/**
 * The rules every nudge passes before it is sent (R1-211, lean plan rules 4 and "Pause"): nothing that falls inside a
 * pause, and no daily reminder after 7 days away until she opens the app again; and how long she has been away, for
 * the comeback push (R1-213). Reads engagement's own settings, learning's study moments and path's days off through
 * their services.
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

  /** These doctors' nudge settings, the defaults for a doctor with no row. */
  async settingsOf(doctorIds: readonly string[]): Promise<Map<string, NudgeSettings>> {
    const s = doctorIds.length ? await this.settings.of(doctorIds) : new Map<string, NudgeSettings>();
    return new Map(doctorIds.map((id) => [id, s.get(id) ?? DEFAULT_NUDGES]));
  }

  /**
   * The reading days each doctor among these has been away by her reading day (R1-211, R1-213): not seen studying,
   * opening the app or setting the reminder since, days she set off not counted. Only doctors away 3 days or more are
   * in the map (fewer change nothing). Days off are read only for a doctor last seen that long ago, and learning is
   * asked only about doctors not seen opening the app or setting the reminder in that time, so most doctors cost one
   * read of engagement's own row (none when `settings`, read already, is given).
   */
  async awayDays(items: readonly GateItem[], settings?: ReadonlyMap<string, NudgeSettings>): Promise<Map<string, number>> {
    const out = new Map<string, number>();
    if (!items.length) return out;
    // Seen recently opening the app or setting the reminder: not away, and learning is not asked about her.
    const s = settings ?? (await this.settings.of(items.map((i) => i.doctorId)));
    const unseen = items.filter((i) => {
      const inApp = lastSeen(s.get(i.doctorId)?.lastOpenAt, i.setAt);
      return !inApp || daysSince(inApp, i.timezone, i.readingDay) >= COUNT_FROM;
    });
    if (!unseen.length) return out;
    const active = await this.activity.lastActive(unseen.map((i) => i.doctorId));
    const maybe = unseen.flatMap((i) => {
      const seen = lastSeen(active.get(i.doctorId), s.get(i.doctorId)?.lastOpenAt, i.setAt);
      return daysSince(seen, i.timezone, i.readingDay) >= COUNT_FROM ? [{ i, seen }] : [];
    });
    for (let n = 0; n < maybe.length; n += PARALLEL)
      await Promise.all(
        maybe.slice(n, n + PARALLEL).map(async ({ i, seen }) => {
          const days = awayDays(seen, i.timezone, i.readingDay, await this.daysOff.offDates(i.doctorId));
          if (days >= COUNT_FROM) out.set(i.doctorId, days);
        }),
      );
    return out;
  }
}
