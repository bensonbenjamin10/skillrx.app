import type { NudgeKindReport, NudgeReport } from '@skillrx/contracts';
import { z } from 'zod';
import { callJson } from '../mcp-api';
import { type AdminTool, readTool } from '../mcp-tool-types';

/**
 * How the nudges are doing (R1-211, lean plan "How we know it works"): per kind, what went, what was opened, and who
 * studied within 6 hours of it, with what was skipped and why. One read; nothing changes.
 */

const NAMES: Record<string, string> = { reminder: 'Daily reminder', comeback: 'Comeback', win: 'Win' };
const pct = (n: number, of: number): string => (of ? `${n} (${Math.round((n / of) * 100)}%)` : String(n));
const skippedOf = (k: NudgeKindReport): string =>
  Object.entries(k.skipped)
    .sort((a, b) => b[1] - a[1])
    .map(([code, n]) => `${code} ×${n}`)
    .join(', ') || '—';

/** The card for a report (exported for its test). */
export function reportCard(r: NudgeReport) {
  const sent = r.kinds.reduce((n, k) => n + k.sent, 0);
  const opened = r.kinds.reduce((n, k) => n + k.opened, 0);
  const studied = r.kinds.reduce((n, k) => n + k.studiedWithin6h, 0);
  const span = r.days === 1 ? 'the last day' : `the last ${r.days} days`;
  return {
    summary: sent
      ? `Over ${span}: ${sent} nudge${sent === 1 ? '' : 's'} sent, ${pct(opened, sent)} opened, ${pct(studied, sent)} studied within 6 hours.`
      : `No nudge was sent over ${span}.`,
    view: {
      kind: 'card' as const,
      title: 'Nudges',
      subtitle: `Over ${span}`,
      tone: 'neutral' as const,
      table: {
        columns: ['Kind', 'Sent', 'Push (passed to Apple/Google)', 'WhatsApp (delivered)', 'Opened', 'Studied in 6 h', 'Failed', 'Skipped', 'Switched off'],
        rows: r.kinds.map((k) => [
          NAMES[k.kind] ?? k.kind,
          String(k.sent),
          `${k.byPush} (${k.pushDelivered})`,
          `${k.byWhatsapp} (${k.whatsappDelivered})`,
          pct(k.opened, k.sent),
          pct(k.studiedWithin6h, k.sent),
          String(k.failed),
          skippedOf(k),
          String(k.switchedOff ?? 0),
        ]),
      },
      facts: [
        { label: 'In brackets', value: 'Push: how many Expo passed on to Apple or Google (known after about 15 minutes; a phone that is off still counts). WhatsApp: how many WhatsApp delivered to her number.' },
        { label: 'Switched off', value: `Doctors who turned that kind off in Me → Notifications in this window and have not turned it back on. ${r.whatsappStopped ?? 0} replied STOP to the WhatsApp reminder.` },
        { label: 'Still counting', value: `${r.kinds.reduce((n, k) => n + k.recent, 0)} sent in the last 6 hours: their "studied" may still rise.` },
      ],
    },
    data: r,
  };
}

const report = readTool({
  name: 'nudge_report',
  title: 'See how the nudges are doing',
  description:
    'Counts per kind of nudge (daily reminder, comeback, win) over the last days: sent, by push and by WhatsApp (and how many of those Expo passed on to Apple or Google, or WhatsApp delivered), opened from the message, studied within 6 hours of it, failed, skipped with the reason (NOTHING_TO_DO, AWAY, NO_CHANNEL, ...), and how many doctors switched each kind off (and replied STOP on WhatsApp).',
  capability: 'ops.read',
  tier: 'read',
  input: z.object({ days: z.number().int().min(1).max(90).optional().describe('How many days back from now (1 to 90). 7 when left out.') }),
  async run({ api }, input) {
    return reportCard(await callJson<NudgeReport>(api, { method: 'GET', path: '/v1/admin/engagement/nudges', query: { days: input.days ?? 7 } }));
  },
});

export const NUDGE_TOOLS: readonly AdminTool[] = [report];
