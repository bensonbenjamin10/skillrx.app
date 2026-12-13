import { RX_ASKS_PER_DAY } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { billingConfig } from './config';
import type { PaymentsPort, StoreEntitlementsPort } from './payments';
import { PlansService, spread } from './plans.service';

describe('plans', () => {
  it('are configured placeholders: ₹3,999 a year (recommended) and ₹499 a month; checkout not open without a gateway', () => {
    const r = new PlansService(billingConfig(undefined), null, null).plans();
    expect(r.plans.map((p) => [p.id, p.priceInr, p.recommended])).toEqual([['yearly', 3999, true], ['monthly', 499, false]]);
    expect(r).toMatchObject({ checkoutAvailable: false, storeAvailable: false, freeMinutesPerDay: 15 });
    expect(r.plans[0]).not.toHaveProperty('storeProductIds');
  });
  it('checkout is open when a gateway is configured', () => {
    const gateway = {} as PaymentsPort;
    expect(new PlansService(billingConfig(undefined), gateway, null).plans().checkoutAvailable).toBe(true);
  });
  it('the store is offered only when the server hears store purchases (ADR-0007)', () => {
    const storeEvents = {} as StoreEntitlementsPort;
    expect(new PlansService(billingConfig(undefined), null, storeEvents).plans()).toMatchObject({ checkoutAvailable: false, storeAvailable: true });
  });
  it('the public website gets the same prices, its own board\'s lines for the paid cards, and nothing about the stores', () => {
    const service = new PlansService(billingConfig(undefined), null, {} as StoreEntitlementsPort);
    const { storeAvailable, benefits: _app, ...rest } = service.plans();
    expect(storeAvailable).toBe(true);
    const { benefits, ...open } = service.publicPlans();
    expect(open).toEqual(rest);
    // Ask Rx is the same on every plan: the count is the server's own, as on the site's Free card.
    expect(benefits).toEqual(['No daily reading limit', 'Every note and question', `Ask Rx, ${RX_ASKS_PER_DAY} answers a day`, 'Phone, tablet and web']);
    expect(service.publicPlans()).not.toHaveProperty('storeAvailable');
    expect(JSON.stringify(service.publicPlans())).not.toContain('skillrx_yearly');
  });
  it('a plan promises only what is built; the app\'s sheet never lists Ask Rx, which is free within its daily count', () => {
    const service = new PlansService(billingConfig(undefined), null, null);
    expect(service.plans().benefits.length).toBeGreaterThan(0);
    for (const b of service.plans().benefits) expect(b).not.toMatch(/\bmocks?\b|\blive\b|\brx\b/i);
    for (const b of service.publicPlans().benefits) expect(b).not.toMatch(/\bmocks?\b|\blive\b|unlimited/i);
  });
  it('spread the price per month and per day', () => {
    expect(spread(3999, 'year')).toEqual({ perMonthInr: 333, perDayInr: 11 });
    expect(spread(499, 'month')).toEqual({ perMonthInr: 499, perDayInr: 17 });
  });
  it('the free minutes come from the env when set', () => {
    expect(billingConfig(30).meter.freeMinutesPerDay).toBe(30);
    expect(() => billingConfig(-1)).toThrow();
  });
});
