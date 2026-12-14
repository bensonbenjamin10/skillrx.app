import { describe, expect, it } from 'vitest';
import { demoKeys } from './ask-demo.service';

const SECRET = 's'.repeat(40);

describe("the keys the demo's counts are kept under", () => {
  it('are hashes: neither the visitor id nor the address can be read from them', () => {
    const k = demoKeys(SECRET, '2026-12-13', 'visitor-0123456789', '49.36.10.5');
    expect(k.visitor).toMatch(/^[0-9a-f]{64}$/);
    expect(k.address).toMatch(/^[0-9a-f]{64}$/);
    expect(k.visitor).not.toBe(k.address);
    // The same words as a visitor id and as an address are two keys: one count never stands in for the other.
    expect(demoKeys(SECRET, '2026-12-13', '49.36.10.5-padded-id', '49.36.10.5').visitor).not.toBe(k.address);
  });
  it('change every day and with the secret, so one day cannot be matched to the next', () => {
    const one = demoKeys(SECRET, '2026-12-13', 'visitor-0123456789', '49.36.10.5');
    const next = demoKeys(SECRET, '2026-12-14', 'visitor-0123456789', '49.36.10.5');
    const other = demoKeys('t'.repeat(40), '2026-12-13', 'visitor-0123456789', '49.36.10.5');
    expect(demoKeys(SECRET, '2026-12-13', 'visitor-0123456789', '49.36.10.5')).toEqual(one);
    for (const k of [next, other]) expect([k.visitor === one.visitor, k.address === one.address]).toEqual([false, false]);
  });
  it('count an IPv6 site as one address (its /48) and an IPv4-mapped address as the IPv4 one', () => {
    const at = (ip: string) => demoKeys(SECRET, '2026-12-13', 'visitor-0123456789', ip).address;
    expect(at('2401:4900:1c2a:7f3e::9')).toBe(at('2401:4900:1c2a:1:2:3:4:5'));
    expect(at('2401:4900:1c2b::1')).not.toBe(at('2401:4900:1c2a::1'));
    expect(at('::ffff:49.36.10.5')).toBe(at('49.36.10.5'));
    expect(at('49.36.10.6')).not.toBe(at('49.36.10.5'));
  });
});
