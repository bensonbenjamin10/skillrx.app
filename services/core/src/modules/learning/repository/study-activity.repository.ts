import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { attempts, completions, lessonRuns, listenPlaces, positions, recallAnswers } from '@skillrx/db/schema/learning';
import { inArray, max } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { StudyActivity } from './study-activity';

/**
 * Every table whose rows mark a moment of study, with that moment's column. Each is read by `doctor_id` first (its
 * primary key or an index), so a lookup never scans a table.
 */
const SOURCES = [
  { t: positions, doctorId: positions.doctorId, at: positions.updatedAt },
  { t: completions, doctorId: completions.doctorId, at: completions.completedAt },
  { t: listenPlaces, doctorId: listenPlaces.doctorId, at: listenPlaces.updatedAt },
  { t: lessonRuns, doctorId: lessonRuns.doctorId, at: lessonRuns.updatedAt },
  { t: attempts, doctorId: attempts.doctorId, at: attempts.answeredAt },
  { t: recallAnswers, doctorId: recallAnswers.doctorId, at: recallAnswers.answeredAt },
] as const;
/** Doctor ids per query: well under Postgres's bind-parameter limit. */
const CHUNK = 5000;

const chunks = <T>(xs: readonly T[]): T[][] => Array.from({ length: Math.ceil(xs.length / CHUNK) }, (_, n) => xs.slice(n * CHUNK, (n + 1) * CHUNK));
const asDate = (v: unknown): Date => (v instanceof Date ? v : new Date(String(v)));

@Injectable()
export class DrizzleStudyActivity implements StudyActivity {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async lastActive(doctorIds: readonly string[]): Promise<Map<string, Date>> {
    const out = new Map<string, Date>();
    for (const ids of chunks([...new Set(doctorIds)]))
      for (const s of SOURCES) {
        const rows = await this.handle.db.select({ doctorId: s.doctorId, at: max(s.at) }).from(s.t).where(inArray(s.doctorId, ids)).groupBy(s.doctorId);
        for (const r of rows) {
          if (!r.at) continue;
          const at = asDate(r.at);
          const was = out.get(r.doctorId);
          if (!was || at > was) out.set(r.doctorId, at);
        }
      }
    return out;
  }
}
