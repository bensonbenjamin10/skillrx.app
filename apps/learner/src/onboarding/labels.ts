import { formatMonthYear, type OnboardingOptions, type PathPreview, type PathProfile } from '@skillrx/contracts';

const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const word = (n: number): string => WORDS[n] ?? String(n);

export const minutesLabel = (m: number, long = false): string => (m === 60 ? (long ? '1 hour' : '1 hr') : `${m} min`);

/** "MD General Medicine" for a resident; the specialty's name for a practising doctor. */
export function specialtyLabel(o: OnboardingOptions, p: PathProfile): string | null {
  const s = o.specialties.find((x) => x.id === p.specialtyId);
  if (!s) return null;
  return p.segment === 'resident' ? `${s.degree} ${s.name}` : s.name;
}

export const examName = (o: OnboardingOptions, id: string | null): string => o.exams.find((e) => e.id === id)?.name ?? '';

/** "Exit exam · May 2028". */
export function examLabel(o: OnboardingOptions, p: PathProfile): string {
  const name = examName(o, p.examId);
  return p.targetDate ? `${name} · ${formatMonthYear(p.targetDate)}` : name;
}

/** When an exam usually happens, for its choice card: "Usually in May", "Book any time". */
export function examWhen(o: OnboardingOptions, id: string): string {
  const e = o.exams.find((x) => x.id === id);
  if (!e) return '';
  if (e.status === 'announced' && e.announcedDate) return `Announced for ${formatMonthYear(e.announcedDate)}`;
  if (e.calendar.kind === 'rolling') return 'Book any time';
  const months = e.calendar.months.map((m) => formatMonthYear(`2000-${String(m).padStart(2, '0')}-01`).slice(0, 3));
  return `Usually in ${months.length > 1 ? `${months.slice(0, -1).join(', ')} or ${months.at(-1)}` : months[0]}`;
}

/** Rx's question over the daily-time chips: "That's 17 months. How much time …". */
export function timeQuestion(p: PathPreview | null): string {
  const ask = 'How much time can you give me on a usual day?';
  if (!p) return ask;
  const span = p.monthsLeft >= 2 ? `${p.monthsLeft} months` : p.daysLeft >= 14 ? `${Math.round(p.daysLeft / 7)} weeks` : `${p.daysLeft} days`;
  return `That's ${span}. ${ask}`;
}

/** Rounds at `minutes`, from the server's table, so the rounds shown always match the minutes shown. */
export const roundsAt = (p: PathPreview, minutes: number): number => p.roundsByMinutes.find((r) => r.minutes === minutes)?.rounds ?? p.rounds;

/**
 * "Nov 2027", or "Not before the exam" when not even one round fits (the server's done-by date is then after the
 * exam). While a save is on its way from a time that fitted no round, the date is not known yet: "…".
 */
export function doneByLabel(p: PathPreview, rounds: number): string {
  if (rounds === 0) return 'Not before the exam';
  return p.rounds === 0 ? '…' : formatMonthYear(p.pathDoneBy);
}

/** "15 min gives one round · 45 min gives three." from the server's rounds for each daily time. */
export function roundsLine(p: PathPreview): string {
  const low = roundsAt(p, 15);
  const high = roundsAt(p, 45);
  const first = low === 0 ? "15 min isn't enough for a full round" : `15 min gives ${word(low)} round${low === 1 ? '' : 's'}`;
  return `${first} · 45 min gives ${word(high)}.`;
}

export const residencyLabel = (p: PathProfile): string => (p.residencyYear ? `year ${p.residencyYear}` : '');
