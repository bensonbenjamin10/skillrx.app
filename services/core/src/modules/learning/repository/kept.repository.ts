import { Inject, Injectable } from '@nestjs/common';
import type { DbHandle } from '@skillrx/db';
import { sql } from 'drizzle-orm';
import { DB } from '../../../platform/database.module';
import type { NoteCount } from '../domain/kept';
import type { Kept } from './kept';

/** An applied ink change of hers that took this row away: `erase` a stroke, `hide` a highlight (as the ink and highlight lists read it). */
const taken = (row: 's' | 'h', kind: 'erase' | 'hide') => {
  const r = sql.raw(row);
  return sql`exists (select 1 from learning.ink_items i join learning.ink_changes e on e.doctor_id = i.doctor_id and e.id = i.change_id and e.applied
    where i.doctor_id = ${r}.doctor_id and i.topic_slug = ${r}.topic_slug and i.target_id = ${r}.id and i.kind = ${kind})`;
};

@Injectable()
export class DrizzleKept implements Kept {
  constructor(@Inject(DB) private readonly handle: DbHandle) {}

  async marksByNote(doctorId: string): Promise<NoteCount[]> {
    const rows = (await this.handle.db.execute(sql`
      select m.topic_slug as "topicSlug", sum(m.n)::int as count from (
        select h.topic_slug, count(*) as n from learning.highlights h where h.doctor_id = ${doctorId} and not ${taken('h', 'hide')} group by h.topic_slug
        union all
        select t.topic_slug, count(*) from learning.section_notes t where t.doctor_id = ${doctorId} and t.deleted_at is null group by t.topic_slug
        union all
        select s.topic_slug, count(distinct (s.block, s.side is not null)) from learning.ink_strokes s
          join learning.ink_changes c on c.doctor_id = s.doctor_id and c.id = s.change_id and c.applied
          where s.doctor_id = ${doctorId} and s.points is not null and not ${taken('s', 'erase')} group by s.topic_slug
      ) m group by m.topic_slug`)) as unknown as NoteCount[];
    return rows.map((r) => ({ topicSlug: r.topicSlug, count: Number(r.count) }));
  }
}
