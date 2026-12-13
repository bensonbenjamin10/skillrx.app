import { formatDayMonth, type Today } from '@skillrx/contracts';
import { dayName } from './labels';

/**
 * The words of Today on a day the doctor set off (board TodayOff*, D-53, rule 1). Pure, so every state is tested.
 * Today asks for nothing that day: the offers are outlined, never filled.
 */
export interface DayOffWords {
  body: string;
  /** Rx's line about the topic the plan picks up with, or null when there is none. */
  rx: string | null;
  recall: { label: string; hint: string } | null;
  readAhead: boolean;
}

const plusDay = (iso: string): string => new Date(Date.parse(`${iso}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
const named = (iso: string): string => `${dayName(iso)} ${formatDayMonth(iso)}`;

/**
 * `headStart`: the build's rule for offering the next topic now (free reading left and the meter known). After a head
 * start the day stays a day off ("You read ahead today."): the server keeps `dayOff` and moves `next` on. Read ahead
 * is told by today's tick with no recall rated today (a tick from recall alone is not reading).
 */
export function dayOffWords(today: Today, headStart: boolean): DayOffWords {
  const resumes = today.day?.resumes ?? null;
  const tomorrow = !!resumes && resumes === plusDay(today.date);
  const when = !resumes ? null : tomorrow ? 'tomorrow' : `on ${named(resumes)}`;
  const tick = today.week.days.find((d) => d.date === today.date)?.active ?? false;
  const readAhead = tick && (today.recall?.answered ?? 0) === 0;
  const opening = readAhead ? 'You read ahead today.' : 'No reading is set for today.';
  const body = when ? `${opening} Your plan picks up ${when}.` : opening;
  const next = today.next;
  const offer = !!next && headStart;
  const rx = next
    ? `${tomorrow ? 'Tomorrow' : resumes ? `Next, on ${named(resumes)}` : 'Next'}: ${next.title}, about ${next.minutes} min.${offer ? ' Want a head start?' : ''}`
    : null;
  const due = today.recall && today.recall.cards > 0 ? today.recall : null;
  return {
    body,
    rx,
    recall: due ? { label: `Recall ${due.cards} ${due.cards === 1 ? 'card' : 'cards'}`, hint: `about ${due.minutes} ${due.minutes === 1 ? 'minute' : 'minutes'}` } : null,
    readAhead: offer,
  };
}

/** The session card's kicker on a day set shorter or longer than the daily time (rule 2); equal says nothing. */
export function sessionKicker(today: Pick<Today, 'day' | 'dailyMinutes'>): { text: string; spoken: string } {
  const d = today.day;
  if (!d?.set || d.minutes === 0 || d.minutes === today.dailyMinutes) return { text: 'Today’s session', spoken: 'Today’s session' };
  const kind = d.minutes < today.dailyMinutes ? 'a short day' : 'a long day';
  return { text: `Today’s session · ${kind}`, spoken: `Today’s session, ${kind}: you set ${d.minutes} minutes.` };
}
