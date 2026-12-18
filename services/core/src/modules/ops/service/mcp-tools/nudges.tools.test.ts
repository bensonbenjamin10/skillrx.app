import type { NudgeReport } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import type { ApiCaller, ApiRequest } from '../mcp-api';
import { NUDGE_TOOLS, reportCard } from './nudges.tools';

const kind = (k: 'reminder' | 'comeback' | 'win', o: Partial<NudgeReport['kinds'][number]> = {}) => ({ kind: k, sent: 0, byPush: 0, byWhatsapp: 0, pushDelivered: 0, whatsappDelivered: 0, opened: 0, studiedWithin6h: 0, recent: 0, failed: 0, skipped: {}, switchedOff: 0, ...o });
const r = (kinds: NudgeReport['kinds'], days = 7): NudgeReport => ({ from: '2026-12-11T00:00:00.000Z', to: '2026-12-18T00:00:00.000Z', days, kinds, whatsappStopped: 2 });

describe('nudge_report', () => {
  it('reads the admin route with the days asked, 7 when left out', async () => {
    const calls: ApiRequest[] = [];
    const api: ApiCaller = { call: async (req) => (calls.push(req), { status: 200, body: r([kind('reminder'), kind('comeback'), kind('win')]) }) };
    const tool = NUDGE_TOOLS[0]!;
    if (tool.tier !== 'read') throw new Error('nudge_report is a read');
    await tool.run({ api, doctorId: 'admin' }, {});
    await tool.run({ api, doctorId: 'admin' }, { days: 30 });
    expect(calls).toEqual([
      { method: 'GET', path: '/v1/admin/engagement/nudges', query: { days: 7 } },
      { method: 'GET', path: '/v1/admin/engagement/nudges', query: { days: 30 } },
    ]);
  });
  it('says what went, what was opened and studied, with shares, and lists skips by reason', () => {
    const c = reportCard(r([kind('reminder', { sent: 4, byPush: 3, byWhatsapp: 2, pushDelivered: 2, whatsappDelivered: 1, opened: 1, studiedWithin6h: 2, recent: 1, skipped: { NOTHING_TO_DO: 1, AWAY: 3 }, switchedOff: 5 }), kind('comeback'), kind('win')]));
    expect(c.summary).toBe('Over the last 7 days: 4 nudges sent, 1 (25%) opened, 2 (50%) studied within 6 hours.');
    expect(c.view.table.rows[0]).toEqual(['Daily reminder', '4', '3 (2)', '2 (1)', '1 (25%)', '2 (50%)', '0', 'AWAY ×3, NOTHING_TO_DO ×1', '5']);
    expect(c.view.facts[1]?.value).toContain('2 replied STOP');
    expect(c.view.table.rows[1]).toEqual(['Comeback', '0', '0 (0)', '0 (0)', '0', '0', '0', '—', '0']);
    expect(reportCard(r([kind('reminder')], 1)).summary).toBe('No nudge was sent over the last day.');
  });
});
