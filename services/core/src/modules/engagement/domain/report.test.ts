import { describe, expect, it } from 'vitest';
import { reportOf, studiedAfter, type ReportedMessage } from './report';

const t = (hhmm: string) => new Date(`2026-12-18T${hhmm}:00Z`);
const msg = (o: Partial<ReportedMessage>): ReportedMessage => ({ doctorId: 'd1', kind: 'reminder', status: 'sent', code: 'REMINDER_SENT', pushOutcome: 'SENT', whatsappOutcome: null, settledAt: t('10:00'), openedAt: null, ...o });

describe('studiedAfter', () => {
  it('counts study from the message’s own 15 minutes up to 6 hours after', () => {
    expect(studiedAfter(t('10:00'), [t('09:45')])).toBe(false);
    expect(studiedAfter(t('10:05'), [t('10:00')])).toBe(true);
    expect(studiedAfter(t('10:00'), [t('15:45')])).toBe(true);
    expect(studiedAfter(t('10:00'), [t('16:00')])).toBe(false);
    expect(studiedAfter(t('10:00'), [])).toBe(false);
  });
});

describe('reportOf', () => {
  it('counts sent, channels, opened, studied, recent, failed and skipped reasons per kind', () => {
    const now = t('20:00');
    const r = reportOf(
      [
        msg({ doctorId: 'a', openedAt: t('10:02') }),
        msg({ doctorId: 'b', pushOutcome: null, whatsappOutcome: 'SENT', settledAt: t('15:00') }),
        msg({ doctorId: 'c', status: 'failed', code: 'REMINDER_FAILED', pushOutcome: 'PUSH_REFUSED' }),
        msg({ doctorId: 'd', status: 'skipped', code: 'NOTHING_TO_DO', pushOutcome: null }),
        msg({ doctorId: 'e', status: 'skipped', code: 'AWAY', pushOutcome: null }),
        msg({ doctorId: 'f', status: 'skipped', code: 'AWAY', pushOutcome: null }),
        msg({ doctorId: 'g', kind: 'win' }),
      ],
      new Map([['a', [t('11:00')]], ['b', [t('09:00')]]]),
      now,
    );
    expect(r.map((k) => k.kind)).toEqual(['reminder', 'comeback', 'win']);
    expect(r[0]).toEqual({ kind: 'reminder', sent: 2, byPush: 1, byWhatsapp: 1, opened: 1, studiedWithin6h: 1, recent: 1, failed: 1, skipped: { NOTHING_TO_DO: 1, AWAY: 2 } });
    expect(r[1]!.sent).toBe(0);
    expect(r[2]!.sent).toBe(1);
  });
});
