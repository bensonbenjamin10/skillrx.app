import type { DbHandle } from '@skillrx/db';
import { sql } from 'drizzle-orm';

export type Tx = Parameters<Parameters<DbHandle['db']['transaction']>[0]>[0];

/** How long an undone stroke keeps its points for a Redo, and an erase or hide naming nothing of hers waits (Pen plan, after the PR 168 review). */
export const INK_KEPT_DAYS = 30;
/** The housekeeping runs on a note at most once in this long (5a review M1): its 30-day cuts move by a day at most. */
export const INK_SWEEP_EVERY_MS = 86_400_000;

/**
 * Ink's housekeeping on one note, under her INK lock, at her first-arriving change there, at most once a day (N-H1, M4;
 * 5a review M1). Strokes whose adding change has stood undone for 30 days lose their points (a later Redo answers
 * `gone`); word marks hidden by a sweep that has stood 30 days are deleted; erase and hide items that still name
 * nothing of hers after 30 days are deleted. Change records stay while
 * the account lives. Returns what it cleared, or null when the note was swept less than a day ago.
 */
export async function sweepInk(tx: Tx, doctorId: string, topicSlug: string, now: Date): Promise<{ cleared: number; forgotten: number } | null> {
  const [last] = (await tx.execute(sql`select swept_at from learning.ink_revs where doctor_id = ${doctorId} and topic_slug = ${topicSlug}`)) as unknown as [{ swept_at: Date | string | null }?];
  if (last?.swept_at && now.getTime() - new Date(last.swept_at).getTime() < INK_SWEEP_EVERY_MS) return null;
  const cut = new Date(now.getTime() - INK_KEPT_DAYS * 86_400_000).toISOString();
  const cleared = await tx.execute(sql`update learning.ink_strokes s set points = null from learning.ink_changes c
    where s.doctor_id = ${doctorId} and s.topic_slug = ${topicSlug} and s.points is not null
      and c.doctor_id = s.doctor_id and c.id = s.change_id and not c.applied and c.changed_at < ${cut}::timestamptz`);
  const forgotten = await tx.execute(sql`delete from learning.ink_items i using learning.ink_changes c
    where i.doctor_id = ${doctorId} and i.topic_slug = ${topicSlug} and i.kind in ('erase', 'hide')
      and c.doctor_id = i.doctor_id and c.id = i.change_id and c.created_at < ${cut}::timestamptz
      and not exists (select 1 from learning.ink_strokes s where s.doctor_id = i.doctor_id and s.id = i.target_id)
      and not exists (select 1 from learning.highlights h where h.doctor_id = i.doctor_id and h.id = i.target_id)`);
  // Word marks hidden by a sweep that has stood 30 days go for good (5b review L1): an Undo that late answers `gone`.
  await tx.execute(sql`delete from learning.highlights h where h.doctor_id = ${doctorId} and h.topic_slug = ${topicSlug} and exists (
    select 1 from learning.ink_items i join learning.ink_changes c on c.doctor_id = i.doctor_id and c.id = i.change_id and c.applied
    where i.doctor_id = h.doctor_id and i.topic_slug = h.topic_slug and i.target_id = h.id and i.kind = 'hide' and c.changed_at < ${cut}::timestamptz)`);
    // rev 0 only for a note with no counter yet; the change's own bump follows in this transaction.
  await tx.execute(sql`insert into learning.ink_revs (doctor_id, topic_slug, rev, swept_at) values (${doctorId}, ${topicSlug}, 0, ${now.toISOString()}::timestamptz)
    on conflict (doctor_id, topic_slug) do update set swept_at = excluded.swept_at`);
  return { cleared: countOf(cleared), forgotten: countOf(forgotten) };
}

/**
 * Room for `need` more stored strokes on the note (N-H1): the points of her erased strokes there are cleared, those
 * erased longest ago first (5a review M2: an old erase is the one least likely to be undone; a stroke erased twice
 * counts from its first erase), and an Undo of that erase then answers `gone`. Strokes that show, and strokes whose
 * drawing stands undone (still in their 30 days for a Redo; 5a review L1), are never cleared; when too few are erased, what is left over drops with `limit`. Returns how many
 * it cleared.
 */
export async function makeInkRoom(tx: Tx, doctorId: string, topicSlug: string, need: number): Promise<number> {
  if (need <= 0) return 0;
  const r = await tx.execute(sql`update learning.ink_strokes t set points = null where t.doctor_id = ${doctorId} and t.id in (
    select s.id from learning.ink_strokes s
      join lateral (select min(e.changed_at) as erased_at from learning.ink_items i
        join learning.ink_changes e on e.doctor_id = i.doctor_id and e.id = i.change_id and e.applied
        where i.doctor_id = s.doctor_id and i.topic_slug = s.topic_slug and i.target_id = s.id and i.kind = 'erase') x on x.erased_at is not null
      join learning.ink_changes c on c.doctor_id = s.doctor_id and c.id = s.change_id and c.applied
      where s.doctor_id = ${doctorId} and s.topic_slug = ${topicSlug} and s.points is not null
      order by x.erased_at, s.created_at, s.id limit ${need})`);
  return countOf(r);
}

const countOf = (r: unknown): number => Number((r as { count?: number }).count ?? 0);
