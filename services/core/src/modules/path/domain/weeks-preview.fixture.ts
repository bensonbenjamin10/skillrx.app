import { addDays, WeeksPreview, type WeeksSettingsBody } from '@skillrx/contracts';
import { plan, type Finished, type MapTopic } from './planner';
import { firstMockFrom } from './preview';
import { choicesOf, minutesByDate, NO_WEEKS, type PathTopic, type StoredWeeks, type WeeksContext } from './weeks';
import { previewOf, type PreviewAsk, type PreviewOutcome, type PreviewWorld } from './weeks-preview';

/**
 * The approved boards' doctor (design/generators/fixture.py and plan.py): 48 topics at 30 min a day from Tue 1 Dec,
 * two read every day, so on Sat 12 Dec 22 are read, Hyperkalaemia and Cirrhosis are today's, and the rest ends on
 * Thu 24 Dec, three days before the first mock on Sun 27 Dec. Nights on Tue 15 to Thu 17 Dec at 15 min move 19 topics
 * and the finish to Sat 26 Dec.
 */
export const MINUTES = [12, 13, 14, 14, 14, 13, 14, 14, 13, 12, 14, 14, 13, 12, 12, 12, 14, 12, 13, 13, 14, 13, 12, 14, 13, 12, 14, 14, 13, 12, 13, 12, 13, 13, 13, 14, 13, 12, 14, 12, 13, 12, 12, 12, 13, 12, 12, 12];
export const TITLES: Record<number, string> = { 22: 'Hyperkalaemia', 23: 'Cirrhosis', 28: 'Thyroid storm and hypothyroidism', 29: 'Adrenal crisis', 30: 'Anaemia: the approach', 31: 'Thrombocytopenia', 47: 'Anaphylaxis' };
export const PARTS: Array<[string, number]> = [['Core', 24], ['GI', 3], ['Endocrine', 3], ['Haematology', 4], ['Rheumatology', 4], ['Neurology', 6], ['Toxicology', 3], ['Emergencies', 1]];
export const partOf = (n: number): string => {
  let upTo = 0;
  for (const [title, count] of PARTS) if (n < (upTo += count)) return title;
  return 'Emergencies';
};
export const START = '2026-12-01';
export const TODAY = '2026-12-12';
export const EXAM = { name: 'Exit exam', date: '2027-05-15' };

export interface Doctor {
  minutes?: readonly number[];
  read?: number;
  dailyMinutes?: number;
  limit?: number | null;
  freeMinutesPerDay?: number;
  kept?: StoredWeeks;
  exam?: string;
}

export function world(d: Doctor = {}): PreviewWorld {
  const minutes = d.minutes ?? MINUTES;
  const read = d.read ?? 22;
  const dailyMinutes = d.dailyMinutes ?? 30;
  const map: MapTopic[] = minutes.map((m, n) => ({ slug: `t${n}`, title: TITLES[n] ?? `Topic ${n}`, chapter: { number: n + 1, title: partOf(n) }, order: 0, highYield: true, segments: [{ segment: 'resident', minutes: m }], sections: [], checks: 0 }));
  // Two a day from the plan's first day, no reading time kept (so no pace is read from them).
  const finished: Finished[] = Array.from({ length: read }, (_, n) => ({ slug: `t${n}`, date: addDays(START, Math.floor(n / 2)), readingSeconds: null }));
  const topics: PathTopic[] = map.map((t, n) => ({ slug: t.slug, title: t.title, part: partOf(n), unread: n >= read }));
  const context: WeeksContext & { freeMinutesPerDay: number } = { today: TODAY, start: START, exam: d.exam ?? EXAM.date, dailyMinutes, limit: d.limit ?? null, freeMinutesPerDay: d.freeMinutesPerDay ?? 15 };
  const lay = (s: StoredWeeks) => plan({ topics: map, tasterSlug: null, segment: 'resident', dailyMinutes, start: START, today: TODAY, finished, set: minutesByDate(s, context).set, firsts: choicesOf(s.firsts, topics) });
  const kept = d.kept ?? NO_WEEKS;
  const mock = firstMockFrom(START, context.exam);
  return { kept, context, topics, before: lay(kept), lay, firstMock: mock > TODAY && mock < context.exam ? mock : null, exam: { ...EXAM, date: context.exam } };
}

export const NIGHTS: WeeksSettingsBody = { days: [{ from: '2026-12-15', to: '2026-12-17', minutes: 15 }], first: null };
export const ask = (settings: WeeksSettingsBody, more: Partial<PreviewAsk> = {}): PreviewAsk => ({ settings, step: 'final', days: null, occasion: null, ...more });
export const seen = (o: PreviewOutcome): WeeksPreview => {
  if (!o.ok) throw new Error(`refused: ${o.code}`);
  // What goes out must read as the contract.
  return WeeksPreview.parse(o.preview);
};
export const see = (settings: WeeksSettingsBody, more: Partial<PreviewAsk> = {}, d: Doctor = {}): WeeksPreview => seen(previewOf(ask(settings, more), world(d)));
