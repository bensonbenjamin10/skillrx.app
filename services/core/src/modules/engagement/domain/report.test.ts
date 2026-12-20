import { describe, expect, it } from 'vitest';
import { reportOf, studiedMoment, type CountedGroup } from './report';

const t = (hhmm: string) => new Date(`2026-12-18T${hhmm}:00Z`);
const g = (o: Partial<CountedGroup>): CountedGroup => ({ kind: 'reminder', status: 'sent', code: 'REMINDER_SENT', count: 0, byPush: 0, byWhatsapp: 0, pushDelivered: 0, whatsappDelivered: 0, opened: 0, studied: 0, recent: 0, ...o });

describe('studiedMoment', () => {
  it('counts study from the message up to 6 hours after it, never before', () => {
    expect(studiedMoment(t('10:00'), t('09:59'))).toBeNull();
    expect(studiedMoment(t('10:00'), t('10:00'))).toEqual(t('10:00'));
    expect(studiedMoment(t('10:00'), t('15:59'))).toEqual(t('15:59'));
    expect(studiedMoment(t('10:00'), t('16:00'))).toBeNull();
    expect(studiedMoment(t('10:00'), undefined)).toBeNull();
  });
});

describe('reportOf', () => {
  it('adds the groups up per kind: sent, channels, opened, studied, recent, failed and skipped reasons', () => {
    const r = reportOf([
      g({ count: 2, byPush: 1, byWhatsapp: 1, pushDelivered: 1, opened: 1, studied: 1, recent: 1 }),
      g({ status: 'failed', code: 'REMINDER_FAILED', count: 1 }),
      g({ status: 'skipped', code: 'NOTHING_TO_DO', count: 1 }),
      g({ status: 'skipped', code: 'AWAY', count: 2 }),
      g({ status: 'skipped', code: null, count: 1 }),
      g({ kind: 'win', count: 1 }),
      g({ kind: 'nonsense', count: 9 }),
    ], { reminder: 3, comeback: 0, win: 1 });
    expect(r.map((k) => k.kind)).toEqual(['reminder', 'comeback', 'win']);
    expect(r[0]).toEqual({ kind: 'reminder', sent: 2, byPush: 1, byWhatsapp: 1, pushDelivered: 1, whatsappDelivered: 0, opened: 1, studiedWithin6h: 1, recent: 1, failed: 1, skipped: { NOTHING_TO_DO: 1, AWAY: 2, UNKNOWN: 1 }, switchedOff: 3 });
    expect(r[1]!.sent).toBe(0);
    expect(r[2]!.sent).toBe(1);
    expect(r[2]!.switchedOff).toBe(1);
    expect(reportOf([])[0]!.switchedOff).toBe(0);
  });
});
