import { formatMonthYear, type PublicPathPreview } from '@skillrx/contracts';
import type { Flag } from '../open/OpenFlag';
import type { Say } from '../open/OpenSay';

/** The exam and its month, as the server has them for her answers. */
export function flagOf(p: PublicPathPreview | null, quiet = false): Flag | null {
  const exam = p?.options.exams.find((e) => e.id === p.chosen.examId);
  return p && exam ? { exam: exam.name, month: formatMonthYear(p.chosen.targetDate), quiet } : null;
}

/** "507 days to Exit exam, May 2028." */
export function daysLine(p: PublicPathPreview | null, quiet = false): Say | null {
  const f = flagOf(p);
  if (!p || !f) return null;
  const n = p.preview.daysLeft;
  const strong = `${n} ${n === 1 ? 'day' : 'days'}`;
  return { line: `${strong} to ${f.exam}, ${f.month}.`, strong, quiet };
}
