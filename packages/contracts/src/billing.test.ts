import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { ListenedBody, ListenedResponse, MAX_LISTEN_SPAN_SECONDS, MAX_LISTEN_SPANS, MeterBeatBody, TopicMeter } from './billing';
import { routes } from './index';

const span = (over: Record<string, unknown> = {}) => ({ spanId: randomUUID(), topicSlug: 'acute-kidney-injury', blockId: 'b-1', startedAt: '2026-12-13T09:00:00.000Z', seconds: 300, ...over });
const beat = { beatId: randomUUID(), topicSlug: 'acute-kidney-injury', blockId: 'b-1', seconds: 30 };

describe('listening on the meter (R1-25 P4)', () => {
  it('a beat may be a listen beat; left out it is a reading beat; nothing else is accepted', () => {
    expect(MeterBeatBody.parse(beat).mode).toBeUndefined();
    expect(MeterBeatBody.parse({ ...beat, mode: 'listen' }).mode).toBe('listen');
    expect(MeterBeatBody.safeParse({ ...beat, mode: 'watch' }).success).toBe(false);
  });

  it('the topic meter says when the warning is due and how listening stops', () => {
    const m = { state: 'free', allowanceSeconds: 900, usedSeconds: 0, remainingSeconds: 900, lastMinutesSeconds: 300, resetsAt: null, timezone: 'Asia/Kolkata', topicSlug: 'aki', stopBlockId: null };
    expect(TopicMeter.parse({ ...m, warnInSeconds: 600, listenStop: 'block' }).warnInSeconds).toBe(600);
    expect(TopicMeter.safeParse({ ...m, warnInSeconds: null, listenStop: 'chapter' }).success).toBe(false);
  });

  it('spans: 1 to 50 per request, each at most 900 s, each id once, nothing unknown', () => {
    const sentAt = '2026-12-14T09:00:00.000Z';
    expect(ListenedBody.safeParse({ spans: [span()], sentAt }).success).toBe(true);
    expect(ListenedBody.safeParse({ spans: [], sentAt }).success).toBe(false);
    expect(ListenedBody.safeParse({ spans: Array.from({ length: MAX_LISTEN_SPANS + 1 }, () => span()), sentAt }).success).toBe(false);
    expect(ListenedBody.safeParse({ spans: [span({ seconds: MAX_LISTEN_SPAN_SECONDS + 1 })], sentAt }).success).toBe(false);
    expect(ListenedBody.safeParse({ spans: [span({ seconds: 0 })], sentAt }).success).toBe(false);
    const twice = span();
    expect(ListenedBody.safeParse({ spans: [twice, twice], sentAt }).success).toBe(false);
    expect(ListenedBody.safeParse({ spans: [span({ countedSeconds: 300 })], sentAt }).success).toBe(false);
    expect(ListenedBody.safeParse({ spans: [span()] }).success).toBe(false);
  });

  it('the answer names each span’s outcome and the meter after them; the route is declared', () => {
    const meter = { state: 'lastFive', allowanceSeconds: 900, usedSeconds: 700, remainingSeconds: 200, lastMinutesSeconds: 300, resetsAt: null, timezone: 'Asia/Kolkata' };
    const ok = ListenedResponse.safeParse({ spans: [{ spanId: randomUUID(), outcome: 'counted', countedSeconds: 120, reason: 'over_allowance' }], meter });
    expect(ok.success).toBe(true);
    expect(routes.billing.listened).toMatchObject({ method: 'POST', path: '/v1/meter/listened', auth: true });
  });
});
