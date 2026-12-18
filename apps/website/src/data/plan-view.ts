import type { PublicPathPreview, PublicPreviewParams } from '@skillrx/contracts';
import type { PlanView } from './examples';

/**
 * "Not given" in a path of the preview: the contracts' NOT_GIVEN, repeated here so the browser's script does not pull
 * in the contracts package (a test checks they agree).
 */
export const NOT_GIVEN = '-';

/** A summary with its separators and "15 min" kept on one line each (design pass, finding 7). */
export const unbroken = (s: string) => s.replace(/ · /g, '\u00a0· ').replace(/(\d+) min\b/g, '$1\u00a0min');

/** The server's plan as the card shows it: every sentence is the server's (docs/domains/path.md, "The public preview"). */
export const toPlanView = (p: PublicPathPreview): PlanView => ({
  summary: p.summary,
  headline: p.headline,
  toExam: p.toExam,
  facts: p.facts,
  tonight: p.tonight?.title ?? null,
  tonightMinutes: p.tonight?.minutes ?? null,
  label: slipLabel(p),
  upNext: p.upNext.map(({ title, day }) => ({ title, day })),
  live: p.live.line,
});

/** What the visitor can change on the card. The exam is always the stage's default (the boards have no exam field). */
export interface PlanChoice {
  segment: string;
  specialtyId: string | null;
  residencyYear: number | null;
  minutes: number;
}

export const choiceOf = (p: PublicPathPreview): PlanChoice => ({
  segment: p.chosen.segment,
  specialtyId: p.chosen.specialtyId,
  residencyYear: p.chosen.residencyYear,
  minutes: p.chosen.dailyMinutes,
});

/**
 * The route's five places for a choice. An answer the stage does not ask for is NOT_GIVEN, so changing the stage never
 * sends a specialty or a year the catalogue would refuse.
 */
export function paramsFor(choice: PlanChoice, options: PublicPathPreview['options']): PublicPreviewParams {
  const stage = options.segments.find((s) => s.id === choice.segment);
  return {
    segment: choice.segment,
    specialtyId: stage?.hasSpecialty && choice.specialtyId ? choice.specialtyId : NOT_GIVEN,
    residencyYear: stage?.hasResidencyYear && choice.residencyYear ? String(choice.residencyYear) : NOT_GIVEN,
    examId: NOT_GIVEN,
    minutes: String(choice.minutes),
  };
}

export const previewPath = (p: PublicPreviewParams) =>
  `/plan-preview/${[p.segment, p.specialtyId, p.residencyYear, p.examId, p.minutes].map(encodeURIComponent).join('/')}`;

/** The foot under the button (approved 13 Dec 2026): above the free minutes it says the free part is time-limited. */
export const footFor = (minutes: number | null, freeMinutes: number | null): string =>
  minutes !== null && freeMinutes !== null && minutes > freeMinutes
    ? `Free for ${freeMinutes} minutes a day. No card.`
    : 'Free. No card. Sign in with a WhatsApp code.';

/**
 * The specialty the visitor picked when it has no live notes, with the one that is open (the default plan's subject):
 * the card then shows "not open yet" instead of a plan over notes that do not exist. Null otherwise.
 */
export function closedSpecialty(initial: PublicPathPreview, current: PublicPathPreview) {
  const open = initial.live.count > 0 ? initial.options.specialties.find((s) => s.id === initial.chosen.specialtyId) : undefined;
  const stage = current.options.segments.find((s) => s.id === current.chosen.segment);
  const picked = current.options.specialties.find((s) => s.id === current.chosen.specialtyId);
  if (!open || !picked || !stage?.hasSpecialty || current.live.count > 0 || picked.id === open.id) return null;
  return { picked, open };
}

/** The Rx slip's corner: "Resident · Medicine", or the stage alone where it has no subject ("PG aspirant"). */
export function slipLabel(p: PublicPathPreview): string {
  const stage = p.options.segments.find((s) => s.id === p.chosen.segment);
  const subject = stage?.hasSpecialty ? p.options.specialties.find((s) => s.id === p.chosen.specialtyId)?.short : undefined;
  return [stage?.title, subject].filter(Boolean).join(' · ');
}

const COUNT: Record<number, string> = { 2: 'two', 3: 'three', 4: 'four' };

const WEEKDAYS: Record<string, string> = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };

/**
 * The slip's "Sig:" line (home restyle boards, 17 Dec 2026): "one note tonight, 12 min. Then GI bleeding on Thursday."
 * The next topic is named by its title up to the colon; its day is the server's ("Thu", or "21 Dec" from a week on).
 */
export function sigFor(plan: Pick<PlanView, 'tonightMinutes' | 'upNext'>): string {
  // From 30 minutes a night the server lays more than one note tonight: those lead Up next with day "Tonight".
  const more = plan.upNext.findIndex((t) => t.day !== 'Tonight');
  const extra = more === -1 ? plan.upNext.length : more;
  const now =
    extra > 0
      ? `${COUNT[extra + 1] ?? extra + 1} notes tonight.`
      : plan.tonightMinutes
        ? `one note tonight, ${plan.tonightMinutes}\u00a0min.`
        : 'one note tonight.';
  const next = plan.upNext[extra];
  if (!next) return now;
  const name = next.title.split(':')[0]!.trim();
  const when = WEEKDAYS[next.day] ? `on ${WEEKDAYS[next.day]}` : /^\d/.test(next.day) ? `on ${next.day}` : next.day.toLowerCase();
  return `${now} Then ${name} ${when}.`;
}
