import type { Today, WeekNote } from '@skillrx/contracts';
import { dayName } from '../labels';
import { dayHead, fullDay } from '../week';

/** One day of the week's pages (ADR-0045). */
export interface DayPage {
  date: string;
  name: string;
  today: boolean;
  past: boolean;
  /** She read or answered something that day. */
  studied: boolean;
  /** Set off, or before the path began, with nothing read on it: a page that was never there. */
  empty: 'off' | 'before' | null;
  read: WeekNote[];
  left: WeekNote[];
}

/** The seven days as pages, each with the notes read on it and those the plan lays on it. The server says which. */
export function dayPages(t: Today): DayPage[] {
  const w = t.thisWeek ?? null;
  const ahead = [...(w?.next ? [w.next] : []), ...(w?.rest ?? [])];
  const s = t.session?.topic;
  return t.week.days.map((d) => {
    const today = d.date === t.date;
    return {
      date: d.date,
      name: dayName(d.date),
      today,
      past: d.date < t.date,
      studied: d.active,
      empty: d.active ? null : d.before ? 'before' : d.off ? 'off' : null,
      read: w?.done?.find((x) => x.on === d.date)?.notes ?? [],
      left: today ? [...(s ? [{ slug: s.slug, title: s.title, minutes: s.minutes }] : []), ...(w?.today ?? [])] : (ahead.find((x) => x.on === d.date)?.notes ?? []),
    };
  });
}

/** What the day's page says to a screen reader. */
export function daySaid(d: DayPage): string {
  const count = d.read.length ? `, ${d.read.length} ${d.read.length === 1 ? 'note' : 'notes'} read` : d.left.length ? `, ${d.left.length} ${d.left.length === 1 ? 'note' : 'notes'} to read` : '';
  const state = d.studied ? 'studied' : d.empty === 'before' ? 'before your path began' : d.empty === 'off' ? 'day off' : d.today ? 'today' : d.past ? 'nothing read' : 'not yet';
  return `${fullDay(d.date)}: ${state}${count}`;
}

export interface DayList {
  head: string;
  read: WeekNote[];
  left: WeekNote[];
  /** Said where the day holds nothing. */
  none: string | null;
}

/** The day the card opens on: today while it holds more than the session's own note, else the next day with something on it. */
export function openingDay(t: Today): string | null {
  const w = t.thisWeek;
  return w?.today.length ? t.date : (w?.next?.on ?? null);
}

/** The notes under the week for the day she picked; `null`, the day it opens on, which may fall next week. */
export function dayList(t: Today, picked: string | null): DayList | null {
  const w = t.thisWeek;
  if (!w) return null;
  if (picked === null) {
    if (w.today.length) return { head: 'Later today', read: [], left: w.today, none: null };
    return w.next ? { head: dayHead(w.next.on, t.date), read: [], left: w.next.notes, none: null } : null;
  }
  const d = dayPages(t).find((x) => x.date === picked);
  if (!d) return null;
  const none = d.read.length || d.left.length ? null
    : d.empty === 'before' ? 'Before your path began.'
    : d.empty === 'off' ? 'A day off, as you planned.'
    : d.studied ? 'You studied this day.'
    : d.past ? 'Nothing was read.'
    : 'No note is set for this day.';
  return { head: d.today ? 'Today' : d.date > t.date ? dayHead(d.date, t.date) : fullDay(d.date), read: d.read, left: d.left, none };
}
