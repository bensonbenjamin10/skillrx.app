import type { AccountPlan } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { dateLabel } from '../../checkout/model';
import { yourPlanRow } from './words';

const END = '2027-12-11T06:00:00.000Z';
const plan = (p: Partial<AccountPlan>): AccountPlan => ({ name: 'Yearly', source: 'store', store: 'app_store', willRenew: true, paidUntil: END, ...p });

describe('yourPlanRow (Me, board MePlan)', () => {
  it('free: the minutes and see plans, opening the plans', () => {
    expect(yourPlanRow(null, 15, true)).toEqual({ detail: 'Free · 15 minutes a day · see plans', opens: 'plans', store: null });
    expect(yourPlanRow(null, 0, true).detail).toBe('Free · see plans');
    expect(yourPlanRow(null, null, true).detail).toBe('Free · see plans');
  });
  it('a renewing store plan names its store and opens the store page', () => {
    expect(yourPlanRow(plan({}), 15, true)).toEqual({ detail: `Yearly · renews ${dateLabel(END)} · App Store`, opens: 'store', store: 'app_store' });
    expect(yourPlanRow(plan({ store: 'play_store' }), 15, true).detail).toBe(`Yearly · renews ${dateLabel(END)} · Google Play`);
  });
  it('a cancelled store plan reads open until', () => {
    expect(yourPlanRow(plan({ willRenew: false }), 15, true).detail).toBe(`Yearly · open until ${dateLabel(END)} · App Store`);
  });
  it('a store plan whose store was never recorded leaves the store off', () => {
    expect(yourPlanRow(plan({ store: null }), 15, true)).toEqual({ detail: `Yearly · renews ${dateLabel(END)}`, opens: 'store', store: null });
  });
  it('a web plan is paid until, and opens the plans to pay early', () => {
    expect(yourPlanRow(plan({ source: 'web', store: null, willRenew: false }), 15, true)).toEqual({ detail: `Yearly · paid until ${dateLabel(END)}`, opens: 'plans', store: null });
  });
  it('a grant is open until', () => {
    expect(yourPlanRow(plan({ source: 'grant', store: null, willRenew: false, name: 'Monthly' }), 15, true).detail).toBe(`Monthly · open until ${dateLabel(END)}`);
  });
  it('not read yet: no line, opens the plans', () => {
    expect(yourPlanRow(null, null, false)).toEqual({ detail: null, opens: 'plans', store: null });
  });
});
