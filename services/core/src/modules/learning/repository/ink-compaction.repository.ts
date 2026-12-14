import type { DbHandle } from '@skillrx/db';
import { sql } from 'drizzle-orm';

export type Tx = Parameters<Parameters<DbHandle['db']['transaction']>[0]>[0];

/** How long an undone stroke keeps its points for a Redo, and an erase or hide naming nothing of hers waits (Pen plan, after the PR 168 review). */
export const INK_KEPT_DAYS = 30;

const erased = sql`exists (select 1 from learning.ink_items i join learning.ink_changes e on e.doctor_id = i.doctor_id and e.id = i.change_id and e.applied
  where i.doctor_id = s.doctor_id and i.target_id = s.id and i.kind = 'erase')`;

/**
 * Ink's housekeeping on one note, under her INK lock, at her next change there (N-H1, M4). Strokes whose adding change
 * has stood undone for 30 days lose their points (a later Redo answers `gone`); erase and hide items that still name
 * nothing of hers after 30 days are deleted. Change records stay while the account lives. Returns what it cleared.
 */
export async function sweepInk(tx: Tx, doctorId: string, topicSlug: string, now: Date): Promise<{ cleared: number; forgotten: number }> {
  const cut = new Date(now.getTime() - INK_KEPT_DAYS * 86_400_000);
  const cleared = await tx.execute(sql`update learning.ink_strokes s set points = null from learning.ink_changes c
    where s.doctor_id = ${doctorId} and s.topic_slug = ${topicSlug} and s.points is not null
      and c.doctor_id = s.doctor_id and c.id = s.change_id and not c.applied and c.changed_at < ${cut.toISOString()}::timestamptz`);
  const forgotten = await tx.execute(sql`delete from learning.ink_items i using learning.ink_changes c
    where i.doctor_id = ${doctorId} and i.topic_slug = ${topicSlug} and i.kind in ('erase', 'hide')
      and c.doctor_id = i.doctor_id and c.id = i.change_id and c.created_at < ${cut.toISOString()}::timestamptz
      and not exists (select 1 from learning.ink_strokes s where s.doctor_id = i.doctor_id and s.id = i.target_id)
      and not exists (select 1 from learning.highlights h where h.doctor_id = i.doctor_id and h.id = i.target_id)`);
  return { cleared: countOf(cleared), forgotten: countOf(forgotten) };
}

/**
 * Room for `need` more stored strokes on the note (N-H1): the points of her oldest erased strokes there are cleared
 * (an Undo of that erase then answers `gone`). Strokes that show, and undone ones still in their 30 days, are never
 * cleared; when too few are erased, what is left over drops with `limit`. Returns how many it cleared.
 */
export async function makeInkRoom(tx: Tx, doctorId: string, topicSlug: string, need: number): Promise<number> {
  if (need <= 0) return 0;
  const r = await tx.execute(sql`update learning.ink_strokes t set points = null where t.doctor_id = ${doctorId} and t.id in (
    select s.id from learning.ink_strokes s where s.doctor_id = ${doctorId} and s.topic_slug = ${topicSlug} and s.points is not null and ${erased}
    order by s.created_at, s.id limit ${need})`);
  return countOf(r);
}

const countOf = (r: unknown): number => Number((r as { count?: number }).count ?? 0);
