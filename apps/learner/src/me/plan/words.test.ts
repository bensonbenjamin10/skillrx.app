import type { AccountPlan } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { dateLabel } from '../../checkout/model';
import { yourPlanRow } from './words';

const END = '2027-12-11T06:00:00.000Z';
const plan = (p: Partial<AccountPlan>): AccountPlan => ({ name: 'Yearly', source: 'store', store: 'app_store', willRenew: true, paidUntil: END, ...p });

describe('yourPlanRow (Me, board MePlan)', () => {
  it('free: the minutes and see plans, opening the plans', () => {
    expect(yourPlanRow(null, 15, true, 'ios')).toEqual({ detail: 'Free · 15 minutes a day · see plans', opens: 'plans', store: null });
    expect(yourPlanRow(null, 0, true, 'ios').detail).toBe('Free · see plans');
    expect(yourPlanRow(null, null, true, 'ios').detail).toBe('Free · see plans');
  });
  it('a renewing store plan names its store and opens the store page', () => {
    expect(yourPlanRow(plan({}), 15, true, 'ios')).toEqual({ detail: `Yearly · renews ${dateLabel(END)} · App Store`, opens: 'store', store: 'app_store' });
    expect(yourPlanRow(plan({ store: 'play_store' }), 15, true, 'ios').detail).toBe(`Yearly · renews ${dateLabel(END)} · Google Play`);
  });
  it('a cancelled store plan reads open until', () => {
    expect(yourPlanRow(plan({ willRenew: false }), 15, true, 'ios').detail).toBe(`Yearly · open until ${dateLabel(END)} · App Store`);
  });
  it('a store plan whose store was never recorded leaves the store off', () => {
    expect(yourPlanRow(plan({ store: null }), 15, true, 'ios')).toEqual({ detail: `Yearly · renews ${dateLabel(END)}`, opens: 'store', store: null });
  });
  it('a web plan is paid until: on the web it opens the plans to pay early; in the apps it is information only (H1)', () => {
    const web = plan({ source: 'web', store: null, willRenew: false });
    expect(yourPlanRow(web, 15, true, 'web')).toEqual({ detail: `Yearly · paid until ${dateLabel(END)}`, opens: 'plans', store: null });
    expect(yourPlanRow(web, 15, true, 'ios')).toEqual({ detail: `Yearly · paid until ${dateLabel(END)}`, opens: 'none', store: null });
    expect(yourPlanRow(web, 15, true, 'android').opens).toBe('none');
  });
  it('a store plan opens its store only on that store’s device; elsewhere the line names it and opens nothing (L5)', () => {
    expect(yourPlanRow(plan({}), 15, true, 'web').opens).toBe('none');
    expect(yourPlanRow(plan({}), 15, true, 'android').opens).toBe('none');
    expect(yourPlanRow(plan({ store: 'play_store' }), 15, true, 'android').opens).toBe('store');
    expect(yourPlanRow(plan({ store: 'play_store' }), 15, true, 'ios').opens).toBe('none');
    expect(yourPlanRow(plan({ store: null }), 15, true, 'web').opens).toBe('none');
  });
  it('a grant is open until, and in the apps opens nothing that can charge', () => {
    const grant = plan({ source: 'grant', store: null, willRenew: false, name: 'Monthly' });
    expect(yourPlanRow(grant, 15, true, 'ios')).toEqual({ detail: `Monthly · open until ${dateLabel(END)}`, opens: 'none', store: null });
    expect(yourPlanRow(grant, 15, true, 'web').opens).toBe('plans');
  });
  it('not read yet: no line, opens the plans', () => {
    expect(yourPlanRow(null, null, false, 'ios')).toEqual({ detail: null, opens: 'plans', store: null });
  });
});
