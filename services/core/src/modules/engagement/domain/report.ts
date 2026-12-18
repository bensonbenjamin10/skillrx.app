import type { NudgeKind, NudgeKindReport } from '@skillrx/contracts';

/** "Studied within 6 hours" of a message (lean plan, "How we know it works"). */
export const STUDIED_WITHIN_MS = 6 * 60 * 60 * 1000;
const KINDS: readonly NudgeKind[] = ['reminder', 'comeback', 'win'];

/** What the report needs of one group of logged messages (a kind, status and code). */
export interface CountedGroup {
  kind: string;
  status: string;
  code: string | null;
  count: number;
  byPush: number;
  byWhatsapp: number;
  pushDelivered: number;
  whatsappDelivered: number;
  opened: number;
  studied: number;
  recent: number;
}

/**
 * The first study moment that counts for a message sent at `sentAt`: her latest study, when it came after the message
 * and inside its 6 hours. Read while the window is open, so a later overwrite of a reading place cannot hide it.
 */
export function studiedMoment(sentAt: Date, lastActive: Date | undefined): Date | null {
  if (!lastActive) return null;
  const t = lastActive.getTime();
  return t >= sentAt.getTime() && t < sentAt.getTime() + STUDIED_WITHIN_MS ? lastActive : null;
}

const empty = (kind: NudgeKind): NudgeKindReport => ({ kind, sent: 0, byPush: 0, byWhatsapp: 0, pushDelivered: 0, whatsappDelivered: 0, opened: 0, studiedWithin6h: 0, recent: 0, failed: 0, skipped: {}, switchedOff: 0 });

/** How many doctors switched each kind off in the window, and are still off (Me → Notifications stamps it). */
export type SwitchedOff = Readonly<Record<NudgeKind, number>>;

/** The counts per kind, every kind listed in the rule's order, from the log's groups and the switch-offs. */
export function reportOf(groups: readonly CountedGroup[], switchedOff?: SwitchedOff): NudgeKindReport[] {
  const out = new Map(KINDS.map((k): [NudgeKind, NudgeKindReport] => [k, { ...empty(k), switchedOff: switchedOff?.[k] ?? 0 }]));
  for (const g of groups) {
    const r = out.get(g.kind as NudgeKind);
    if (!r) continue;
    if (g.status === 'failed') r.failed += g.count;
    else if (g.status === 'skipped') r.skipped[g.code ?? 'UNKNOWN'] = (r.skipped[g.code ?? 'UNKNOWN'] ?? 0) + g.count;
    if (g.status !== 'sent') continue;
    r.sent += g.count;
    r.byPush += g.byPush;
    r.byWhatsapp += g.byWhatsapp;
    r.pushDelivered += g.pushDelivered;
    r.whatsappDelivered += g.whatsappDelivered;
    r.opened += g.opened;
    r.studiedWithin6h += g.studied;
    r.recent += g.recent;
  }
  return [...out.values()];
}
