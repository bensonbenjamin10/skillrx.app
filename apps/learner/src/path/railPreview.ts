import type { PathWeek, WeeksAfterWeek, WeeksPreview } from '@skillrx/contracts';
import { topics } from './view';

/** The moves the rail shows inside a week while a preview is open (board PlanTablet). */
export const RAIL_MOVES_SHOWN = 3;

/** What the rail shows for one week of the plan while Plan with Rx's preview is open beside it. */
export interface WeekPreview {
  /** "Would be 11 topics · 15 min on Tue 15 to Thu 17 Dec". */
  line: string;
  /** The first moves, in the week the first of them leaves; with the fold's words after them. */
  moves: { slug: string; title: string; was: string; now: string }[];
  rest: string | null;
}

/** "Tue 15 Dec" → "Tue 15": the rail's short day, the month being the week's own. */
export const shortDay = (s: string): string => s.split(' ').slice(0, 2).join(' ');

/** "Would be 11 topics", with the set days' words when the week would have some. */
export const wouldBe = (w: WeeksAfterWeek): string => `Would be ${topics(w.total)}${w.set ? ` · ${w.set}` : ''}`;

/**
 * The rail's preview for one week (boards PlanTablet, PlanWeb): its new count when the preview changes it, and the first
 * moves inside the week the first move leaves from. Null when the preview leaves the week as it is. Every word but
 * "Would be" is the server's.
 */
export function weekPreview(preview: WeeksPreview | null, week: PathWeek): WeekPreview | null {
  if (!preview || !preview.changed || week.when === 'past') return null;
  const after = preview.afterWeeks.find((a) => a.week === week.week) ?? null;
  const first = preview.moves[0];
  const holds = !!first && week.from <= first.from && first.from <= week.to;
  if (!after && !holds) return null;
  return {
    line: after ? wouldBe(after) : '',
    moves: holds ? preview.moves.slice(0, RAIL_MOVES_SHOWN).map((m) => ({ slug: m.slug, title: m.title, was: shortDay(m.was), now: shortDay(m.now) })) : [],
    rest: holds && preview.moves.length > RAIL_MOVES_SHOWN ? (preview.movesSummary?.rest ?? null) : null,
  };
}
