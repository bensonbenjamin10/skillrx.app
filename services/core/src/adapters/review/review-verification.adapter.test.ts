import { describe, expect, it, vi } from 'vitest';
import type { VerificationPort } from '../../modules/identity';
import { ReviewVerificationAdapter } from './review-verification.adapter';

const REVIEWER = '+919400000001';
const DOCTOR = '+919812345678';

function inner(): VerificationPort & { start: ReturnType<typeof vi.fn>; check: ReturnType<typeof vi.fn> } {
  return { start: vi.fn(async () => ({ ok: true as const })), check: vi.fn(async () => 'wrong' as const) };
}

describe('ReviewVerificationAdapter', () => {
  it('sends nothing to the reviewer number and accepts only its fixed code', async () => {
    const real = inner();
    const a = new ReviewVerificationAdapter(real, REVIEWER, '271828');
    expect(await a.start(REVIEWER, 'whatsapp')).toEqual({ ok: true });
    expect(await a.check(REVIEWER, '000000')).toBe('wrong');
    expect(await a.check(REVIEWER, '27182')).toBe('wrong');
    expect(await a.check(REVIEWER, '271828')).toBe('approved');
    expect(real.start).not.toHaveBeenCalled();
    expect(real.check).not.toHaveBeenCalled();
  });

  it('never accepts the review code for any other number: those go to the real sender', async () => {
    const real = inner();
    const a = new ReviewVerificationAdapter(real, REVIEWER, '271828');
    await a.start(DOCTOR, 'whatsapp');
    expect(real.start).toHaveBeenCalledWith(DOCTOR, 'whatsapp');
    expect(await a.check(DOCTOR, '271828')).toBe('wrong');
    expect(real.check).toHaveBeenCalledWith(DOCTOR, '271828');
  });
});
