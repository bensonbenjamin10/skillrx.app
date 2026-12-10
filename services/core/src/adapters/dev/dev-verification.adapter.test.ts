import { describe, expect, it } from 'vitest';
import { DevVerificationAdapter } from './dev-verification.adapter';

describe('DevVerificationAdapter', () => {
  it('accepts the configured code once, only after a start', async () => {
    const a = new DevVerificationAdapter('424242');
    expect(await a.check('+919812345678', '424242')).toBe('expired');
    await a.start('+919812345678', 'whatsapp');
    expect(await a.check('+919812345678', '000000')).toBe('wrong');
    expect(await a.check('+919812345678', '424242')).toBe('approved');
    expect(await a.check('+919812345678', '424242')).toBe('expired');
  });
  it('expires after 10 minutes and locks after 5 wrong tries', async () => {
    let t = 0;
    const a = new DevVerificationAdapter('424242', () => t);
    await a.start('+919812345678', 'sms');
    t = 10 * 60_000;
    expect(await a.check('+919812345678', '424242')).toBe('expired');
    t = 0;
    await a.start('+919812345678', 'sms');
    for (let i = 0; i < 5; i++) expect(await a.check('+919812345678', '111111')).toBe('wrong');
    expect(await a.check('+919812345678', '424242')).toBe('expired');
  });
});
