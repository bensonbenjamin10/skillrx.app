import { describe, expect, it } from 'vitest';
import { ApiError, HealthResponse, routes } from './index';

describe('contracts', () => {
  it('every route path is versioned and unique', () => {
    const all = Object.values(routes).flatMap((ctx) => Object.values(ctx));
    expect(all.every((r) => r.path.startsWith('/v1/'))).toBe(true);
    expect(new Set(all.map((r) => `${r.method} ${r.path}`)).size).toBe(all.length);
  });
  it('rejects an error without a typed code', () => {
    expect(ApiError.safeParse({ error: { code: 'OOPS', message: 'x', traceId: 't' } }).success).toBe(false);
  });
  it('parses a health response', () => {
    expect(HealthResponse.parse({ status: 'ok', database: 'up', version: '0.0.0' }).database).toBe('up');
  });
});

describe('indianMobileToE164', () => {
  it('accepts the ways people type a mobile number', async () => {
    const { indianMobileToE164 } = await import('./index');
    for (const t of ['98765 43210', '9876543210', '+91 98765-43210', '09876543210', '919876543210', '+919876543210'])
      expect(indianMobileToE164(t)).toBe('+919876543210');
  });
  it('refuses landlines, short numbers and trunk-prefixed variants of +91', async () => {
    const { indianMobileToE164 } = await import('./index');
    for (const t of ['2212345678', '98765', '+91 0987654321', 'abc', '']) expect(indianMobileToE164(t)).toBeNull();
  });
  it('formats a number for display', async () => {
    const { formatIndianMobile } = await import('./index');
    expect(formatIndianMobile('+919876543210')).toBe('+91 98765 43210');
  });
});

describe('onboarding contracts', () => {
  it('a profile save is partial and strict; daily time is one of the offered values', async () => {
    const { UpdatePathProfileBody, UpdateMeBody } = await import('./index');
    expect(UpdatePathProfileBody.safeParse({}).success).toBe(true);
    expect(UpdatePathProfileBody.safeParse({ dailyMinutes: 30 }).success).toBe(true);
    expect(UpdatePathProfileBody.safeParse({ dailyMinutes: 20 }).success).toBe(false);
    expect(UpdatePathProfileBody.safeParse({ targetDate: '2028-02-30' }).success).toBe(false);
    expect(UpdatePathProfileBody.safeParse({ extra: 1 }).success).toBe(false);
    expect(UpdateMeBody.parse({ displayName: '  Dr Priya ' }).displayName).toBe('Dr Priya');
    expect(UpdateMeBody.safeParse({ displayName: ' ' }).success).toBe(false);
  });
  it('a switch preview takes the goal answers only: no complete, no time zone, nothing unknown', async () => {
    const { SwitchBody } = await import('./index');
    expect(SwitchBody.safeParse({}).success).toBe(true);
    expect(SwitchBody.safeParse({ segment: 'pg', examId: 'neet-pg', targetDate: '2027-08-18', dailyMinutes: 45 }).success).toBe(true);
    for (const bad of [{ complete: true }, { timezone: 'Asia/Kolkata' }, { extra: 1 }, { dailyMinutes: 20 }]) expect(SwitchBody.safeParse(bad).success).toBe(false);
  });
  it('a display name is one trimmed line of printable text, at most 60 characters', async () => {
    const { UpdateMeBody } = await import('./index');
    const ok = (n: string) => UpdateMeBody.safeParse({ displayName: n }).success;
    expect(ok('Dr Priya Ñúñez-Rao')).toBe(true);
    expect(ok('डॉ. प्रिया')).toBe(true);
    expect(UpdateMeBody.parse({ displayName: 'Dr Priya\n' }).displayName).toBe('Dr Priya');
    expect(ok('Dr\nPriya')).toBe(false);
    expect(ok('Dr\tPriya')).toBe(false);
    expect(ok('Dr\u0000Priya')).toBe(false);
    expect(ok('Dr\u202EPriya')).toBe(false);
    expect(ok('a'.repeat(60))).toBe(true);
    expect(ok('a'.repeat(61))).toBe(false);
  });
  it('an exam date may be up to six years ahead', async () => {
    const { latestExamDate, MAX_EXAM_YEARS_AHEAD } = await import('./index');
    expect(MAX_EXAM_YEARS_AHEAD).toBe(6);
    expect(latestExamDate('2026-12-10')).toBe('2032-12-14');
  });
});

describe('dates (India time)', () => {
  it('counts days and months, and formats for display', async () => {
    const d = await import('./index');
    expect(d.indiaToday(new Date('2026-12-10T19:00:00Z'))).toBe('2026-12-11'); // 00:30 IST
    expect(d.daysBetween('2026-12-10', '2028-05-15')).toBe(522);
    expect(d.monthsBetween('2026-12-10', '2028-05-15')).toBe(17);
    expect(d.monthsBetween('2026-12-20', '2027-01-10')).toBe(0);
    expect(d.addMonths('2027-01-31', 1, 31)).toBe('2027-02-28');
    expect(d.weekday('2027-01-03')).toBe(0);
    expect(d.formatMonthYear('2028-05-15')).toBe('May 2028');
    expect(d.formatDayMonth('2027-01-03')).toBe('3 Jan');
  });
});

describe('time zones', () => {
  it('maps legacy names forward and leaves current ones alone', async () => {
    const { canonicalTimeZone, dateInZone, isTimeZone } = await import('./index');
    expect(canonicalTimeZone('Asia/Calcutta')).toBe('Asia/Kolkata');
    expect(canonicalTimeZone('Europe/London')).toBe('Europe/London');
    expect(isTimeZone('Mars/Olympus')).toBe(false);
    expect(dateInZone(new Date('2026-12-10T19:00:00Z'), 'Asia/Kolkata')).toBe('2026-12-11');
    expect(dateInZone(new Date('2026-12-10T19:00:00Z'), 'Mars/Olympus')).toBe('2026-12-11');
  });
});

describe('reminders and push devices', () => {
  it('a reminder is set with a time, zone and channels, or turned off with `{ off: true }`', async () => {
    const { PutReminderBody } = await import('./index');
    expect(PutReminderBody.safeParse({ time: '21:00', timezone: 'Asia/Kolkata', push: false, whatsapp: true }).success).toBe(true);
    expect(PutReminderBody.safeParse({ off: true }).success).toBe(true);
    expect(PutReminderBody.safeParse({ off: false }).success).toBe(false);
    expect(PutReminderBody.safeParse({ off: true, time: '21:00' }).success).toBe(false);
  });
  it('a push token is an Expo push token', async () => {
    const { RegisterPushDeviceBody } = await import('./index');
    const ok = (token: string) => RegisterPushDeviceBody.safeParse({ platform: 'ios', token }).success;
    expect(ok('ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]')).toBe(true);
    expect(ok('ExpoPushToken[ab_C-12]')).toBe(true);
    expect(ok('ExponentPushToken[]')).toBe(false);
    expect(ok('a-native-fcm-token-1234')).toBe(false);
    expect(ok('ExponentPushToken[abc] ')).toBe(false);
  });
});

describe('recall contracts', () => {
  it('a rating is strict: a uuid answer id, one of three ratings, and a channel', async () => {
    const { PostRecallAnswerBody } = await import('./index');
    const ok = { sessionId: '7d3c8c5e-1f3a-4f8a-9d1b-2a6f0e3b9c11', cardId: '0b5e6a7c-2d4f-4b1a-8c3e-9f0a1b2c3d4e', rating: 'gotIt', answerId: 'f1e2d3c4-b5a6-4978-8a9b-0c1d2e3f4a5b', channel: 'whatsapp' };
    expect(PostRecallAnswerBody.safeParse(ok).success).toBe(true);
    expect(PostRecallAnswerBody.safeParse({ ...ok, rating: 'easy' }).success).toBe(false);
    expect(PostRecallAnswerBody.safeParse({ ...ok, channel: 'sms' }).success).toBe(false);
    expect(PostRecallAnswerBody.safeParse({ ...ok, dueOn: '2026-12-12' }).success).toBe(false);
  });
  it('a card report carries at most an optional reason of up to 500 characters, nothing else', async () => {
    const { CardReportBody, routes } = await import('./index');
    expect(CardReportBody.safeParse({}).success).toBe(true);
    expect(CardReportBody.safeParse({ reason: 'The pearl contradicts the table.' }).success).toBe(true);
    expect(CardReportBody.safeParse({ reason: '   ' }).success).toBe(false);
    expect(CardReportBody.safeParse({ reason: 'x'.repeat(501) }).success).toBe(false);
    expect(CardReportBody.safeParse({ verdict: 'wrong' }).success).toBe(false);
    expect(routes.recall.reportCard).toMatchObject({ method: 'POST', path: '/v1/cards/:id/report', auth: true });
  });
  it('card reports for reviewers: admin only, a bounded limit, and nothing that names a doctor', async () => {
    const { CardReportGroup, CardReportsQuery, routes } = await import('./index');
    expect(routes.recall.cardReports).toMatchObject({ method: 'GET', path: '/v1/admin/card-reports', admin: true });
    expect(CardReportsQuery.parse({ limit: '10' })).toEqual({ limit: 10 });
    expect(CardReportsQuery.safeParse({ limit: '0' }).success).toBe(false);
    expect(CardReportsQuery.safeParse({ limit: '201' }).success).toBe(false);
    expect(Object.keys(CardReportGroup.shape).filter((k) => /doctorId|phone/i.test(k))).toEqual([]);
  });
});

describe('account deletion contracts (R1-43)', () => {
  it('an answer of /v1/me from a server one deploy behind, with no `deletion`, still opens: it reads as null', async () => {
    const { Me } = await import('./index');
    const older = { id: '6f1c0c8e-2b9a-4b8e-9d4e-0d2a5f3c1a11', phone: '+919812345678', displayName: null, credentials: null, publicName: null, termsVersion: null, role: 'doctor' };
    expect(Me.parse(older).deletion).toBeNull();
    const open = { requestedAt: '2026-12-13T08:00:00.000Z', dueOn: '2027-01-12', daysLeft: 30 };
    expect(Me.parse({ ...older, deletion: open }).deletion).toEqual(open);
  });
  it('the ask takes a request id and nothing else', async () => {
    const { RequestDeletionBody } = await import('./index');
    expect(RequestDeletionBody.safeParse({ requestId: '6f1c0c8e-2b9a-4b8e-9d4e-0d2a5f3c1a11' }).success).toBe(true);
    expect(RequestDeletionBody.safeParse({}).success).toBe(false);
    expect(RequestDeletionBody.safeParse({ requestId: '6f1c0c8e-2b9a-4b8e-9d4e-0d2a5f3c1a11', doctorId: 'x' }).success).toBe(false);
  });
  it('an admin finds an account by its number alone, and the admin routes are marked admin', async () => {
    const { AdminDeletionPreviewBody, routes } = await import('./index');
    expect(AdminDeletionPreviewBody.parse({ phone: ' 98765 43210 ' })).toEqual({ phone: '98765 43210' });
    expect(AdminDeletionPreviewBody.safeParse({ phone: '98765 43210', doctorId: 'x' }).success).toBe(false);
    expect(AdminDeletionPreviewBody.safeParse({ phone: '9876' }).success).toBe(false);
    const { adminErasures, adminPreview, adminRequest, adminKeep } = routes.account;
    for (const r of [adminErasures, adminPreview, adminRequest, adminKeep]) expect([r.path.startsWith('/v1/admin/'), r.admin]).toEqual([true, true]);
  });
});
