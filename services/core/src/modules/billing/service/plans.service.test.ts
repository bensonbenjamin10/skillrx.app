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
  it('the public website gets the same prices and benefits, and nothing about the stores', () => {
    const service = new PlansService(billingConfig(undefined), null, {} as StoreEntitlementsPort);
    const { storeAvailable, ...rest } = service.plans();
    expect(storeAvailable).toBe(true);
    expect(service.publicPlans()).toEqual(rest);
    expect(service.publicPlans()).not.toHaveProperty('storeAvailable');
    expect(JSON.stringify(service.publicPlans())).not.toContain('skillrx_yearly');
  });
  it('a plan promises only what is built, and never Ask Rx, which is free within its daily count', () => {
    const { benefits } = new PlansService(billingConfig(undefined), null, null).publicPlans();
    expect(benefits.length).toBeGreaterThan(0);
    for (const b of benefits) expect(b).not.toMatch(/\bmocks?\b|\blive\b|\brx\b/i);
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
