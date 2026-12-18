import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { nudgeSettings } from '@skillrx/db/schema/engagement';
import { and, gte, inArray, lt, sql, type AnyColumn, type SQL } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { NudgeSettings, NudgeSettingsPatch, NudgeSettingsStore, SwitchCounts } from './nudge-settings';

/** Doctor ids per query: well under Postgres's bind-parameter limit. */
const CHUNK = 5000;

@Injectable()
export class DrizzleNudgeSettings implements NudgeSettingsStore {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async of(doctorIds: readonly string[]): Promise<Map<string, NudgeSettings>> {
    const ids = [...new Set(doctorIds)];
    const out = new Map<string, NudgeSettings>();
    for (let i = 0; i < ids.length; i += CHUNK) {
      const rows = await this.handle.db.select().from(nudgeSettings).where(inArray(nudgeSettings.doctorId, ids.slice(i, i + CHUNK)));
      for (const r of rows) out.set(r.doctorId, { pausedUntil: r.pausedUntil, comeback: r.comeback, wins: r.wins, lastOpenAt: r.lastOpenAt, whatsappStopped: r.whatsappStoppedAt !== null });
    }
    return out;
  }

  async recordOpen(doctorId: string, now: Date): Promise<void> {
    await this.handle.db
      .insert(nudgeSettings)
      .values({ doctorId, lastOpenAt: now, updatedAt: now })
      .onConflictDoUpdate({
        target: nudgeSettings.doctorId,
        set: { lastOpenAt: sql`greatest(${nudgeSettings.lastOpenAt}, excluded.last_open_at)`, updatedAt: sql`excluded.updated_at` },
      });
  }

  async save(doctorId: string, patch: NudgeSettingsPatch, now: Date): Promise<void> {
    await this.handle.db
      .insert(nudgeSettings)
      .values({ doctorId, ...patch, updatedAt: now })
      .onConflictDoUpdate({ target: nudgeSettings.doctorId, set: { ...patch, updatedAt: now } });
  }

  async switchCounts(from: Date, to: Date): Promise<SwitchCounts> {
    const within = (c: AnyColumn): SQL => sql`count(*) filter (where ${and(gte(c, from), lt(c, to))})`;
    const [r] = await this.handle.db
      .select({
        reminder: within(nudgeSettings.reminderOffAt),
        comeback: within(nudgeSettings.comebackOffAt),
        win: within(nudgeSettings.winsOffAt),
        whatsappStopped: within(nudgeSettings.whatsappStoppedAt),
      })
      .from(nudgeSettings);
    return { reminder: Number(r?.reminder ?? 0), comeback: Number(r?.comeback ?? 0), win: Number(r?.win ?? 0), whatsappStopped: Number(r?.whatsappStopped ?? 0) };
  }
}
