import { formatMonthYear, type OnboardingOptions, type PathPreview, type PathProfile } from '@skillrx/contracts';

const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const word = (n: number): string => WORDS[n] ?? String(n);

/** "15 min" … "60 min": one unit on every chip and line (round 2, A11). */
export const minutesLabel = (m: number): string => `${m} min`;

/** "MD General Medicine" for a resident; the specialty's name for a practising doctor. The same in the row and its choices (A12). */
export function specialtyName(o: OnboardingOptions, p: Pick<PathProfile, 'segment'>, id: string | null): string | null {
  const s = o.specialties.find((x) => x.id === id);
  if (!s) return null;
  return p.segment === 'resident' ? `${s.degree} ${s.name}` : s.name;
}

export const specialtyLabel = (o: OnboardingOptions, p: PathProfile): string | null => specialtyName(o, p, p.specialtyId);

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

/**
 * What the chosen daily time buys, in a sentence (round 2, A11): "30 min a day: 2 revision rounds before May 2028." from
 * the server's rounds for each daily time, then what a heavy day does.
 */
export function minutesLine(p: PathPreview, minutes: number, examDate: string | null): string {
  const rounds = roundsAt(p, minutes);
  const before = examDate ? ` before ${formatMonthYear(examDate)}` : '';
  const buys = rounds === 0 ? `isn't enough for a full revision round${before}` : `${word(rounds)} revision round${rounds === 1 ? '' : 's'}${before}`;
  return `${minutesLabel(minutes)} a day: ${buys}. ${HEAVY_DAY}`;
}

export const HEAVY_DAY = 'On a heavy day Rx cuts Today to 10 min and your streak stays.';

export const residencyLabel = (p: PathProfile): string => (p.residencyYear ? `year ${p.residencyYear}` : '');
