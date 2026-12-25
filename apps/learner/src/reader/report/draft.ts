import { NOTE_REPORT_WORDS_MAX, NoteReportTarget, NoteReportWhat, Slug } from '@skillrx/contracts';
import { z } from 'zod';

/** A report she has begun and not sent: kept on the device until it is (R1-271). `id` goes with every send, so a retry is one report. */
export const ReportDraft = z.object({ id: z.uuid(), slug: Slug, target: NoteReportTarget, what: NoteReportWhat.nullable(), words: z.string().max(NOTE_REPORT_WORDS_MAX) });
export type ReportDraft = z.infer<typeof ReportDraft>;

/** The native store's values should stay under 2 KB (waiting.ts): the oldest draft goes first past it. */
export const DRAFT_BYTES = 1900;
const bytes = (s: string): number => new TextEncoder().encode(s).length;

export const sameTarget = (a: Pick<ReportDraft, 'slug' | 'target'>, b: Pick<ReportDraft, 'slug' | 'target'>): boolean => a.slug === b.slug && a.target.kind === b.target.kind && a.target.id === b.target.id;
export const withoutDraft = (all: readonly ReportDraft[], d: Pick<ReportDraft, 'slug' | 'target'>): ReportDraft[] => all.filter((x) => !sameTarget(x, d));

/** The drafts with `d` as the newest. One with nothing picked or typed is not kept. */
export function withDraft(all: readonly ReportDraft[], d: ReportDraft): ReportDraft[] {
  const rest = withoutDraft(all, d);
  if (!d.what && !d.words.trim()) return rest;
  const next = [...rest, d];
  while (next.length > 1 && bytes(serializeDrafts('00000000-0000-4000-8000-000000000000', next)) > DRAFT_BYTES) next.shift();
  return next;
}

export const serializeDrafts = (doctorId: string, items: readonly ReportDraft[]): string => JSON.stringify({ doctorId, items });

/** What was stored for this doctor; anything unreadable, or another doctor's, is none. */
export function parseDrafts(raw: string | null, doctorId: string): ReportDraft[] {
  if (!raw) return [];
  try {
    const o = JSON.parse(raw) as { doctorId?: unknown; items?: unknown } | null;
    if (o?.doctorId !== doctorId || !Array.isArray(o.items)) return [];
    return o.items.flatMap((i) => {
      const r = ReportDraft.safeParse(i);
      return r.success ? [r.data] : [];
    });
  } catch {
    return [];
  }
}
