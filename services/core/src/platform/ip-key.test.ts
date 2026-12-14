import { describe, expect, it } from 'vitest';
import { ipKey } from './ip-key';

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
