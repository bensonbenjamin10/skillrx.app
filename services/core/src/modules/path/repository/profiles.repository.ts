import { Inject, Injectable } from '@nestjs/common';
import type { DailyMinutes, GoalChange, GoalSnapshot, Reminder, SegmentId } from '@skillrx/contracts';
import type { DbHandle } from '@skillrx/db';
import { goalChanges, profiles } from '@skillrx/db/schema/path';
import { and, desc, eq, inArray, isNotNull, or, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { ProfileState } from '../domain/profile';
import { settleWeeks } from './plan-settings.repository';
import type { GoalHistory, ProfileChange, Profiles, ReminderAudience, Reminders, ReminderSettings, ReminderSubscriber } from './profiles';

type Row = typeof profiles.$inferSelect;
type Tx = Parameters<Parameters<DbHandle['db']['transaction']>[0]>[0];
type Change<E> = ProfileChange<E>;

/** The row as the domain sees it. Ids and enums were checked by the service before they were written. */
const toState = (r: Row): ProfileState => ({
  segment: r.segment as SegmentId | null,
  residencyYear: r.residencyYear,
  specialtyId: r.specialtyId,
  examId: r.examId,
  targetDate: r.targetDate,
  targetDateSetBy: r.targetDateSetBy as ProfileState['targetDateSetBy'],
  dailyMinutes: r.dailyMinutes as DailyMinutes | null,
  completedAt: r.completedAt,
  planStartedAt: r.planStartedAt,
});

@Injectable()
export class DrizzleProfiles implements Profiles, Reminders, GoalHistory, ReminderAudience {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async find(doctorId: string): Promise<ProfileState | null> {
    const [r] = await this.handle.db.select().from(profiles).where(eq(profiles.doctorId, doctorId)).limit(1);
    return r ? toState(r) : null;
  }

  async history(doctorId: string, limit: number): Promise<GoalChange[]> {
    const rows = await this.handle.db.select().from(goalChanges).where(eq(goalChanges.doctorId, doctorId)).orderBy(desc(goalChanges.changedAt), desc(goalChanges.id)).limit(limit);
    return rows.map((r) => ({ changedAt: r.changedAt.toISOString(), from: r.from as GoalSnapshot, to: r.to as GoalSnapshot, topicsFinished: r.topicsFinished }));
  }

  async settings(doctorId: string): Promise<ReminderSettings> {
    const [r] = await this.handle.db
      .select({ time: profiles.reminderTime, timezone: profiles.timezone, push: profiles.reminderPush, whatsapp: profiles.reminderWhatsapp })
      .from(profiles)
      .where(eq(profiles.doctorId, doctorId))
      .limit(1);
    return {
      reminder: r?.time && r.timezone ? { time: r.time, timezone: r.timezone, push: r.push, whatsapp: r.whatsapp } : null,
      timezone: r?.timezone ?? null,
    };
  }

  async setReminder(doctorId: string, r: Reminder, now: Date): Promise<boolean> {
    return this.onFinished(doctorId, { reminderTime: r.time, timezone: r.timezone, reminderPush: r.push, reminderWhatsapp: r.whatsapp, reminderSetAt: now, updatedAt: now });
  }

  async setReminderWhatsapp(doctorId: string, on: boolean, now: Date): Promise<boolean> {
    const rows = await this.handle.db
      .update(profiles)
      .set({ reminderWhatsapp: on, updatedAt: now })
      .where(and(eq(profiles.doctorId, doctorId), isNotNull(profiles.reminderTime)))
      .returning({ doctorId: profiles.doctorId });
    return rows.length > 0;
  }

  async clearReminder(doctorId: string, now: Date): Promise<boolean> {
    return this.onFinished(doctorId, { reminderTime: null, reminderPush: false, reminderWhatsapp: false, reminderSetAt: null, updatedAt: now });
  }

  /** A finished doctor with a reminder time and a channel on. */
  private readonly subscribed = and(isNotNull(profiles.completedAt), isNotNull(profiles.reminderTime), isNotNull(profiles.timezone), or(eq(profiles.reminderPush, true), eq(profiles.reminderWhatsapp, true)));

  async reminderZones(): Promise<string[]> {
    const rows = await this.handle.db.selectDistinct({ zone: profiles.timezone }).from(profiles).where(this.subscribed);
    return rows.map((r) => r.zone!).filter(Boolean);
  }

  async remindersAt(zone: string, times: readonly string[]): Promise<ReminderSubscriber[]> {
    if (!times.length) return [];
    const rows = await this.handle.db
      .select({
        doctorId: profiles.doctorId,
        time: profiles.reminderTime,
        timezone: profiles.timezone,
        push: profiles.reminderPush,
        whatsapp: profiles.reminderWhatsapp,
        setAt: profiles.reminderSetAt,
      })
      .from(profiles)
      .where(and(this.subscribed, eq(profiles.timezone, zone), inArray(profiles.reminderTime, [...times])));
    return rows.map((r) => ({ doctorId: r.doctorId, time: r.time!, timezone: r.timezone!, push: r.push, whatsapp: r.whatsapp, setAt: r.setAt }));
  }

  async setTimezone(doctorId: string, timezone: string, now: Date): Promise<void> {
    // A new zone moves the reminder's instant: it counts as setting the reminder again (no instant send on a trip).
    await this.handle.db
      .update(profiles)
      .set({ timezone, reminderSetAt: sql`case when ${profiles.timezone} is distinct from ${timezone} then ${now.toISOString()}::timestamptz else ${profiles.reminderSetAt} end`, updatedAt: now })
      .where(eq(profiles.doctorId, doctorId));
  }

  /** Writes `set` on a finished profile; false (nothing written) before onboarding is finished. */
  private async onFinished(doctorId: string, set: Partial<typeof profiles.$inferInsert>): Promise<boolean> {
    const done = await this.handle.db
      .update(profiles)
      .set(set)
      .where(and(eq(profiles.doctorId, doctorId), isNotNull(profiles.completedAt)))
      .returning({ doctorId: profiles.doctorId });
    return done.length > 0;
  }

  async update<E>(
    doctorId: string,
    change: (current: ProfileState | null) => Promise<Change<E>>,
    now: Date,
  ): Promise<Change<E>> {
    return this.handle.db.transaction(async (tx) => {
      const lock = () => tx.select().from(profiles).where(eq(profiles.doctorId, doctorId)).for('update').limit(1);
      const [r] = await lock();
      if (r) return this.write(tx, doctorId, await change(toState(r)), now);
      // First save. Two first saves can race (two devices): both see no row. Insert or do nothing; the loser's insert
      // waits on the winner's key, then does nothing, and the loser re-runs its change on the winner's row under the
      // lock, so it merges its answers into the winner's instead of overwriting them.
      const first = await change(null);
      if (!first.ok) return first;
      const inserted = await tx
        .insert(profiles)
        .values({ doctorId, ...first.state, updatedAt: now })
        .onConflictDoNothing({ target: profiles.doctorId })
        .returning({ doctorId: profiles.doctorId });
      if (inserted.length) return first;
      const [winner] = await lock();
      return this.write(tx, doctorId, await change(winner ? toState(winner) : null), now);
    });
  }

  private async write<E>(tx: Tx, doctorId: string, result: Change<E>, now: Date): Promise<Change<E>> {
    if (!result.ok) return result;
    if (result.weeks) await settleWeeks(tx, doctorId, result.weeks, now);
    if (!result.change) {
      await tx.update(profiles).set({ ...result.state, updatedAt: now }).where(eq(profiles.doctorId, doctorId));
      return result;
    }
    // A switch: one reading of the database's clock, under the lock, starts the new plan and dates the history row,
    // so switches are ordered as they were applied and the plan starts exactly when the history says it changed.
    const [{ at }] = (await tx.execute(sql`select clock_timestamp() as at`)) as unknown as [{ at: Date | string }];
    const startedAt = new Date(at);
    const state = { ...result.state, planStartedAt: startedAt };
    await tx.update(profiles).set({ ...state, updatedAt: now }).where(eq(profiles.doctorId, doctorId));
    await tx.insert(goalChanges).values({ doctorId, changedAt: startedAt, ...result.change });
    return { ...result, state };
  }
}
