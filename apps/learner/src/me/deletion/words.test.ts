import type { AccountPlan } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { askLede, askPlanNote, changeMindLine, daysLeftChip, meRowDetail, setPlanStrip, spellDay } from './words';

const plan = (p: Partial<AccountPlan>): AccountPlan => ({ name: 'Yearly', source: 'web', store: null, willRenew: false, paidUntil: '2027-11-04T06:00:00.000Z', ...p });

describe('delete my account words', () => {
  it('spells dates out, never 12/01', () => {
    expect(spellDay('2027-01-12')).toBe('12 January 2027');
    expect(spellDay('2026-12-03')).toBe('3 December 2026');
  });

  it('says the server window and date', () => {
    expect(askLede(30, '2027-01-12')).toBe('When you tap Delete, you are signed out on all your devices and your reminders stop. In 30 days, on 12 January 2027, your account is deleted for good.');
    expect(changeMindLine('2027-01-12')).toBe('Sign in before 12 January 2027 and choose “Keep my account”. Nothing is deleted until then.');
    expect(meRowDetail(30)).toBe('Deleted 30 days after you ask');
  });

  it('the chip: N days left, then the last day, then the last chance; never "1 day left"', () => {
    expect(daysLeftChip(26)).toBe('26 days left');
    expect(daysLeftChip(2)).toBe('2 days left');
    expect(daysLeftChip(1)).toBe('Last day to keep it');
    expect(daysLeftChip(0)).toBe('Last chance to keep it');
  });

  it('no plan, no note', () => {
    expect(askPlanNote(null)).toBeNull();
    expect(setPlanStrip(null)).toBeNull();
  });

  it('a web plan is a group that says the time left is not refunded', () => {
    const n = askPlanNote(plan({}));
    expect(n?.kind).toBe('group');
    expect(n?.text).toMatch(/^Your Yearly plan is paid until 4 November 2027\. .*The time left is not refunded\.$/);
    expect(setPlanStrip(plan({}))).toBeNull();
  });

  it('a renewing store plan is a strip naming the store, on both screens', () => {
    expect(askPlanNote(plan({ source: 'store', store: 'app_store', willRenew: true }))).toEqual({
      kind: 'strip',
      text: 'Your Yearly plan is billed by the App Store. Deleting your account does not cancel it. Cancel it there, so you are not charged again.',
    });
    expect(askPlanNote(plan({ source: 'store', store: 'play_store', willRenew: true }))?.text).toContain('billed by Google Play.');
    expect(askPlanNote(plan({ source: 'store', store: null, willRenew: true }))?.text).toContain('billed by the store you bought it from.');
    expect(setPlanStrip(plan({ source: 'store', store: 'app_store', willRenew: true }))).toBe('Your Yearly plan is still billed by the App Store. Cancel it there, so you are not charged again.');
  });

  it('a store plan that will not renew, or a grant, is a group with no word on refunds', () => {
    for (const p of [plan({ source: 'store', store: 'play_store', willRenew: false }), plan({ source: 'grant' })]) {
      const n = askPlanNote(p);
      expect(n?.kind).toBe('group');
      expect(n?.text).not.toMatch(/refund/);
      expect(setPlanStrip(p)).toBeNull();
    }
  });
});
