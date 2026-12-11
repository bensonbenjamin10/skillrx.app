import { indianMobileToE164 } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { normalisePhone } from './phone';

describe('normalisePhone', () => {
  it('keeps a valid Indian mobile as E.164', () => {
    expect(normalisePhone('+919876543210')).toBe('+919876543210');
    expect(normalisePhone('+916000000001')).toBe('+916000000001');
  });
  it('canonicalises a trunk 0 written after the country code, so one person has one account', () => {
    expect(normalisePhone('+9109876543210')).toBe('+919876543210');
  });
  it('refuses landlines, invalid and toll-free numbers', () => {
    expect(normalisePhone('+911123456789')).toBeNull(); // Delhi landline
    expect(normalisePhone('+916123456789')).toBeNull(); // shaped like a mobile, but a Patna landline
    expect(normalisePhone('+915123456789')).toBeNull(); // no Indian mobile starts with 5
    expect(normalisePhone('+911800123456')).toBeNull(); // toll-free
    expect(normalisePhone('+999123456789')).toBeNull(); // no such country
  });
  it('allows numbers the metadata cannot split into mobile and landline (US, Canada)', () => {
    expect(normalisePhone('+12015550123')).toBe('+12015550123');
  });
  it("accepts only numbers the app's Indian helper also accepts", () => {
    for (const typed of ['98765 43210', '+91 70123-45678', '09876543210', '919876543210', '6000000001', '8999999999'])
      expect(normalisePhone(indianMobileToE164(typed)!)).toBe(indianMobileToE164(typed));
    for (const typed of ['5876543210', '1123456789', '98765', '0000000000'])
      expect(indianMobileToE164(typed)).toBeNull();
  });
});
