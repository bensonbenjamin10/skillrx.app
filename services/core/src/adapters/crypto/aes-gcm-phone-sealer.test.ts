import { describe, expect, it } from 'vitest';
import { AesGcmPhoneSealer } from './aes-gcm-phone-sealer';

const KEY = Buffer.alloc(32, 7).toString('base64');
const OTHER = Buffer.alloc(32, 9).toString('base64');
const PHONE = '+919812345678';

describe("the waitlist's sealer", () => {
  const sealer = new AesGcmPhoneSealer(KEY);

  it('seals a number so only the same key reads it back, and never the same way twice', () => {
    const a = sealer.seal(PHONE);
    const b = sealer.seal(PHONE);
    expect(a).not.toBe(b);
    expect(a).not.toContain('9812345678');
    expect(a.startsWith('v1.')).toBe(true);
    const key = sealer.find(PHONE);
    expect([sealer.open(a, key), sealer.open(b, key)]).toEqual([PHONE, PHONE]);
    expect(new AesGcmPhoneSealer(OTHER).open(a, new AesGcmPhoneSealer(OTHER).find(PHONE))).toBeNull();
  });

  it("opens only under its own row's hash, so a sealed value moved to another row reads nothing", () => {
    expect(sealer.open(sealer.seal(PHONE), sealer.find('+919812345679'))).toBeNull();
  });

  it('reads nothing from a damaged or foreign value', () => {
    const sealed = sealer.seal(PHONE);
    const flipped = `${sealed.slice(0, -2)}${sealed.at(-2) === 'A' ? 'B' : 'A'}${sealed.at(-1)}`;
    for (const bad of [flipped, sealed.replace('v1.', 'v2.'), 'v1.', 'v1.AAAA', '', PHONE]) expect(sealer.open(bad, sealer.find(PHONE)), bad).toBeNull();
  });

  it('finds a number by the same hash every time, a hash that differs by number and by key and holds no digits', () => {
    expect(sealer.find(PHONE)).toBe(new AesGcmPhoneSealer(KEY).find(PHONE));
    expect(sealer.find(PHONE)).not.toBe(sealer.find('+919812345679'));
    expect(sealer.find(PHONE)).not.toBe(new AesGcmPhoneSealer(OTHER).find(PHONE));
    expect(sealer.find(PHONE)).toMatch(/^[0-9a-f]{64}$/);
  });

  it('refuses a key that is not 32 bytes', () => {
    expect(() => new AesGcmPhoneSealer(Buffer.alloc(16).toString('base64'))).toThrow('32 bytes');
  });
});
