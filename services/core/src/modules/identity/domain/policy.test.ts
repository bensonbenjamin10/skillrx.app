import { describe, expect, it } from 'vitest';
import { afterWrongTry, CHECK_LIMITS, checkRefusal, ipKey, SEND_LIMITS, sendRefusal, type CheckCounts, type SendCounts } from './policy';

const sends = (o: Partial<SendCounts> = {}): SendCounts => ({ phone10Min: 0, phoneDay: 0, source10Min: 0, sourceDay: 0, ipHour: 0, ...o });

describe('sendRefusal', () => {
  it('allows under every limit and refuses at each one', () => {
    expect(sendRefusal(sends())).toBeNull();
    expect(sendRefusal(sends({ phone10Min: SEND_LIMITS.perPhone10Min }))).toMatch(/10 minutes/);
    expect(sendRefusal(sends({ phoneDay: SEND_LIMITS.perPhoneDay }))).toMatch(/tomorrow/);
    expect(sendRefusal(sends({ ipHour: SEND_LIMITS.perIpHour }))).toMatch(/network/);
  });
  it("one source gets only its share of a phone's sends; another source still has the rest", () => {
    expect(sendRefusal(sends({ phone10Min: 3, source10Min: SEND_LIMITS.perSource10Min }))).toMatch(/10 minutes/);
    expect(sendRefusal(sends({ phone10Min: 3, source10Min: 0 }))).toBeNull();
    expect(sendRefusal(sends({ phoneDay: 10, sourceDay: SEND_LIMITS.perSourceDay }))).toMatch(/tomorrow/);
    expect(SEND_LIMITS.perSource10Min).toBeLessThan(SEND_LIMITS.perPhone10Min);
  });
});

const now = new Date('2026-12-11T10:00:00Z');
const ago = (s: number) => new Date(now.getTime() - s * 1000);
const checks = (phone = 0, source = 0, ipHour = 0, oldest: Date | null = null): CheckCounts => ({
  phone: { n: phone, oldest: phone ? oldest : null },
  source: { n: source, oldest: source ? oldest : null },
  ipHour: { n: ipHour, oldest: ipHour ? oldest : null },
});

describe('tries at a code', () => {
  it('counts down: 5 for the phone, at most 3 from one source', () => {
    expect(afterWrongTry(checks(), now)).toEqual({ triesLeft: 2 }); // this source's share: 3 - 1
    expect(afterWrongTry(checks(1, 1, 1, ago(60)), now)).toEqual({ triesLeft: 1 });
    // The owner, from another source, after a stranger spent their 3: 5 - 4 = 1 left.
    expect(afterWrongTry(checks(3, 0, 0, ago(60)), now)).toEqual({ triesLeft: 1 });
  });
  it('the last try reports 0 and when the lockout ends', () => {
    expect(afterWrongTry(checks(2, 2, 2, ago(4 * 60)), now)).toEqual({ triesLeft: 0, retryAfterSeconds: 6 * 60 });
    expect(afterWrongTry(checks(4, 0, 0, ago(60)), now)).toEqual({ triesLeft: 0, retryAfterSeconds: 9 * 60 });
  });
  it('refuses a locked source, a locked phone and a busy network, with when to retry', () => {
    expect(checkRefusal(checks(), now)).toBeNull();
    expect(checkRefusal(checks(3, 3, 3, ago(120)), now)).toEqual({ message: 'Too many wrong codes for this number. Try again in 8 minutes.', retryAfterSeconds: 480 });
    expect(checkRefusal(checks(CHECK_LIMITS.perPhone, 0, 0, ago(590)), now)).toMatchObject({ retryAfterSeconds: 10, message: /a minute/ });
    expect(checkRefusal(checks(0, 0, CHECK_LIMITS.perIpHour, ago(30 * 60)), now)).toMatchObject({ retryAfterSeconds: 1800, message: /network.*30 minutes/ });
  });
});

describe('ipKey', () => {
  it('keeps IPv4 (and IPv4-mapped IPv6) as the address', () => {
    expect(ipKey('49.36.10.5')).toBe('49.36.10.5');
    expect(ipKey('::ffff:49.36.10.5')).toBe('49.36.10.5');
  });
  it('counts IPv6 by its /48, however it is written, so rotating /64s inside one site is one source', () => {
    expect(ipKey('2401:4900:1c2a:7f3e:1:2:3:4')).toBe('2401:4900:1c2a::/48');
    expect(ipKey('2401:4900:1c2a:7f3e::9')).toBe('2401:4900:1c2a::/48');
    expect(ipKey('2401:4900:1c2a:ffff::1')).toBe('2401:4900:1c2a::/48');
    expect(ipKey('2401:4900::1')).toBe('2401:4900:0::/48');
    expect(ipKey('2401:4900:1c2b::1')).not.toBe(ipKey('2401:4900:1c2a::1'));
  });
});
