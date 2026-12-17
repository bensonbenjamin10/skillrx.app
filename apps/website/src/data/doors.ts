import type { PublicPathPreview } from '@skillrx/contracts';

/** One "Where you stand" door (home restyle boards, approved by Benson 17 Dec 2026). */
export interface Door {
  id: string;
  title: string;
  /** "Exit exam or NEET SS, paced to your year of residency." Every exam name is the API's. */
  line: string;
  /** "Medicine notes live" while the open subject has published notes; null otherwise (never "coming"). */
  live: string | null;
  go: string;
}

/** The boards' order and each door's link words; a stage the boards do not know comes last as "Plan my reading". */
const ORDER = ['resident', 'pg', 'mbbs', 'practice'];
const GO: Record<string, string> = { resident: 'Plan my residency', pg: 'Plan my PG prep', mbbs: 'Plan my MBBS' };

/** "A, B or C". */
export const orList = (xs: readonly string[]): string =>
  xs.length <= 1 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} or ${xs[xs.length - 1]}`;

/**
 * The doors from the preview's options: each stage's exams in the API's order, and the live line from the default plan
 * (its subject and how many of its notes are published). A stage with no exam the API names gets no door.
 */
export function doorsOf(p: PublicPathPreview): Door[] {
  const exams = new Map(p.options.exams.map((e) => [e.id, e.name]));
  const subject = p.options.specialties.find((s) => s.id === p.chosen.specialtyId)?.short;
  const live = subject && p.live.count > 0 ? `${subject} notes live` : null;
  const rank = (id: string) => (ORDER.includes(id) ? ORDER.indexOf(id) : ORDER.length);
  return [...p.options.segments]
    .sort((a, b) => rank(a.id) - rank(b.id))
    .flatMap((s) => {
      const names = s.examIds.map((id) => exams.get(id)).filter((n): n is string => Boolean(n));
      if (!names.length) return [];
      const pace = s.hasResidencyYear ? 'paced to your year of residency' : 'to your exam date';
      return [{ id: s.id, title: s.title, line: `${orList(names)}, ${pace}.`, live, go: GO[s.id] ?? 'Plan my reading' }];
    });
}

/** The glance strip's first fact: "292 Medicine notes live", from the default plan; null when nothing is live. */
export function liveFact(p: PublicPathPreview | null): { value: string; label: string } | null {
  if (!p || p.live.count <= 0) return null;
  const subject = p.options.specialties.find((s) => s.id === p.chosen.specialtyId)?.short;
  return { value: p.live.count.toLocaleString('en-IN'), label: subject ? `${subject} notes live` : 'notes live' };
}

/** A stage id from the address (`/?stage=pg`), or null when it is not one the preview offers. */
export const stageFrom = (raw: unknown, p: PublicPathPreview | null): string | null =>
  typeof raw === 'string' && p?.options.segments.some((s) => s.id === raw) ? raw : null;

/** The event a door sends the plan card so it changes stage in place, without a reload. */
export const STAGE_EVENT = 'skillrx:plan-stage';
