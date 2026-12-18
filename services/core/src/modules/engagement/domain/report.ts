import type { NudgeKind, NudgeKindReport } from '@skillrx/contracts';

/** "Studied within 6 hours" of a message (lean plan, "How we know it works"). */
export const STUDIED_WITHIN_MS = 6 * 60 * 60 * 1000;
/** Study is read in 15-minute spans (learning's `activeSpans`). */
const SPAN_MS = 15 * 60 * 1000;
const KINDS: readonly NudgeKind[] = ['reminder', 'comeback', 'win'];

/** What the report needs of a logged message. */
export interface ReportedMessage {
  doctorId: string;
  kind: string;
  status: string;
  code: string | null;
  pushOutcome: string | null;
  whatsappOutcome: string | null;
  settledAt: Date;
  openedAt: Date | null;
}

/**
 * True when one of the doctor's study spans (start instants, in order) touches `[sentAt, sentAt + 6 h)`. A span that
 * began in the same 15 minutes as the message counts: study is known to the 15 minutes only.
 */
export function studiedAfter(sentAt: Date, spans: readonly Date[]): boolean {
  const lo = sentAt.getTime() - SPAN_MS;
  const hi = sentAt.getTime() + STUDIED_WITHIN_MS;
  return spans.some((s) => s.getTime() > lo && s.getTime() < hi);
}

const empty = (kind: NudgeKind): NudgeKindReport => ({ kind, sent: 0, byPush: 0, byWhatsapp: 0, opened: 0, studiedWithin6h: 0, recent: 0, failed: 0, skipped: {} });

/** The counts per kind (every kind listed, in the rule's order), from the messages and each doctor's study spans. */
export function reportOf(messages: readonly ReportedMessage[], spans: ReadonlyMap<string, readonly Date[]>, now: Date): NudgeKindReport[] {
  const out = new Map(KINDS.map((k) => [k, empty(k)] as const));
  for (const m of messages) {
    const r = out.get(m.kind as NudgeKind);
    if (!r) continue;
    if (m.status === 'failed') r.failed++;
    else if (m.status === 'skipped') r.skipped[m.code ?? 'UNKNOWN'] = (r.skipped[m.code ?? 'UNKNOWN'] ?? 0) + 1;
    if (m.status !== 'sent') continue;
    r.sent++;
    if (m.pushOutcome === 'SENT') r.byPush++;
    if (m.whatsappOutcome === 'SENT') r.byWhatsapp++;
    if (m.openedAt) r.opened++;
    if (studiedAfter(m.settledAt, spans.get(m.doctorId) ?? [])) r.studiedWithin6h++;
    if (now.getTime() - m.settledAt.getTime() < STUDIED_WITHIN_MS) r.recent++;
  }
  return [...out.values()];
}
