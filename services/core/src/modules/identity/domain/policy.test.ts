import { describe, expect, it } from 'vitest';
import { ipKey, SEND_LIMITS, sendRefusal } from './policy';

describe('sendRefusal', () => {
  it('allows under every limit and refuses at each one', () => {
    expect(sendRefusal({ phone10Min: 0, phoneDay: 0, ipHour: 0 })).toBeNull();
    expect(sendRefusal({ phone10Min: SEND_LIMITS.perPhone10Min, phoneDay: 3, ipHour: 3 })).toMatch(/10 minutes/);
    expect(sendRefusal({ phone10Min: 0, phoneDay: SEND_LIMITS.perPhoneDay, ipHour: 0 })).toMatch(/tomorrow/);
    expect(sendRefusal({ phone10Min: 0, phoneDay: 0, ipHour: SEND_LIMITS.perIpHour })).toMatch(/network/);
  });
});

describe('ipKey', () => {
  it('keeps IPv4 (and IPv4-mapped IPv6) as the address', () => {
    expect(ipKey('49.36.10.5')).toBe('49.36.10.5');
    expect(ipKey('::ffff:49.36.10.5')).toBe('49.36.10.5');
  });
  it('counts IPv6 by its /64, however it is written', () => {
    expect(ipKey('2401:4900:1c2a:7f3e:1:2:3:4')).toBe('2401:4900:1c2a:7f3e::/64');
    expect(ipKey('2401:4900:1c2a:7f3e::9')).toBe('2401:4900:1c2a:7f3e::/64');
    expect(ipKey('2401:4900::1')).toBe('2401:4900:0:0::/64');
  });
});
