import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { attempts, completions, listenPlaces, positions, recallAnswers } from '@skillrx/db/schema/learning';
import { and, gte, inArray, lt, max, sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { StudyActivity } from './study-activity';

/** Every table whose rows mark a moment of study, with that moment's column. */
const SOURCES = [
  { t: positions, doctorId: positions.doctorId, at: positions.updatedAt },
  { t: completions, doctorId: completions.doctorId, at: completions.completedAt },
  { t: listenPlaces, doctorId: listenPlaces.doctorId, at: listenPlaces.updatedAt },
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

  async activeSpans(doctorIds: readonly string[], from: Date, to: Date): Promise<Map<string, Date[]>> {
    const seen = new Map<string, Set<number>>();
    for (const ids of chunks([...new Set(doctorIds)]))
      for (const s of SOURCES) {
        const span = sql<string | Date>`date_bin('15 minutes', ${s.at}, timestamptz '2000-01-01T00:00:00Z')`;
        const rows = await this.handle.db
          .selectDistinct({ doctorId: s.doctorId, at: span })
          .from(s.t)
          .where(and(inArray(s.doctorId, ids), gte(s.at, from), lt(s.at, to)));
        for (const r of rows) {
          let set = seen.get(r.doctorId);
          if (!set) seen.set(r.doctorId, (set = new Set()));
          set.add(asDate(r.at).getTime());
        }
      }
    return new Map([...seen].map(([id, set]) => [id, [...set].sort((a, b) => a - b).map((t) => new Date(t))]));
  }
}
