import { COMPANY, GRIEVANCE_OFFICER, SUPPORT_EMAIL, type PublicPlansResponse } from '@skillrx/contracts';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { SiteConfig } from '../config';
import type { PublicSource } from '../data/source';
import { ContactPage } from './ContactPage';
import { GetAppPage } from './GetAppPage';
import { NotFoundPage } from './NotFoundPage';
import { PlansPage } from './PlansPage';

const config: SiteConfig = { apiUrl: 'https://api.test', appUrl: 'https://app.test', indexable: false, siteUrl: 'https://site.test', websiteKey: null, clientIpHeader: null, adMeasurement: false, waitlist: false, problems: [] };
const PLANS: PublicPlansResponse = {
  plans: [
    { id: 'monthly', name: 'Monthly', period: 'month', priceInr: 499, perMonthInr: 499, perDayInr: 17, recommended: false, note: 'Cancel any time' },
    { id: 'yearly', name: 'Yearly', period: 'year', priceInr: 3999, perMonthInr: 333, perDayInr: 11, recommended: true, note: 'Best value' },
  ],
  benefits: ['No daily reading limit', 'Every note and question'],
  checkoutAvailable: false,
  freeMinutesPerDay: 15,
};
type Page = (p: { config: SiteConfig; source: PublicSource; now: Date }) => Promise<ReactElement>;
const render = async (page: Page, plans: PublicPlansResponse | null = PLANS) =>
  renderToStaticMarkup(await page({ config, source: { plans: async () => plans, pathPreview: async () => null, pathPreviewFor: async () => null, askDemo: async () => ({ kind: 'unavailable' as const }) }, now: new Date('2026-12-13T12:00:00Z') }));
const text = (html: string) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');

describe('the Plans page', () => {
  it('shows the server prices, the year first, and the site line instead of the server notes', async () => {
    const t = text(await render(PlansPage));
    expect(t.indexOf('Yearly')).toBeLessThan(t.indexOf('Monthly'));
    expect(t).toContain('₹3,999for 12 months');
    expect(t).toContain('₹499for 1 month');
    expect(t).toContain('Paid once on the web. Does not renew by itself.');
    for (const b of PLANS.benefits) expect(t).toContain(b);
    expect(t).not.toMatch(/Best value|Cancel any time/);
    expect(t).toContain('Read 15 minutes a day for free');
  });

  it('while checkout is closed: no Choose button and no payment steps', async () => {
    const t = text(await render(PlansPage));
    expect(t).toContain('Plans open soon');
    expect(t).not.toMatch(/Choose Yearly|What happens when you pay/);
  });

  it('once checkout is open: a Choose button per plan and the payment steps', async () => {
    const html = await render(PlansPage, { ...PLANS, checkoutAvailable: true });
    expect(text(html)).toMatch(/Choose Yearly.*Choose Monthly/);
    expect(text(html)).toContain('What happens when you pay');
  });

  it('with the API down: one line, Free still offered, no tax slot', async () => {
    const html = await render(PlansPage, null);
    expect(text(html)).toContain('Prices are not loading right now.');
    expect(text(html)).toContain('Free, every day');
    expect(html).not.toContain('data-slot');
  });

  it('marks Plans as the page you are on', async () => {
    expect(await render(PlansPage)).toMatch(/aria-current="page"[^>]*>Plans</);
  });
});

describe('Contact', () => {
  it('takes every fact from company.ts, and draws what nobody has given yet as a slot', async () => {
    const html = await render(ContactPage);
    for (const f of [SUPPORT_EMAIL, GRIEVANCE_OFFICER.name, GRIEVANCE_OFFICER.email, COMPANY.address]) expect(text(html)).toContain(f);
    expect(html).toContain(`href="mailto:${SUPPORT_EMAIL}"`);
    expect(html).toContain(`href="mailto:${GRIEVANCE_OFFICER.email}"`);
    expect(text(html)).toContain('Customer care number');
    expect(html).not.toContain('Message on WhatsApp'); // no number yet, so no button that cannot work
  });
});

describe('Get the app', () => {
  it('opens the app in the browser and promises no store date', async () => {
    const html = await render(GetAppPage);
    expect(html).toContain('href="https://app.test/"');
    expect(text(html)).toContain('Apps for iPhone and Android are being built.');
    expect(html).not.toMatch(/apps\.apple\.com|play\.google\.com/);
  });
});

describe('every page', () => {
  it.each([['Plans', PlansPage], ['Contact', ContactPage], ['Get the app', GetAppPage], ['404', NotFoundPage]] as const)(
    '%s: names the legal entity, links only to live pages, never says Rex',
    async (_, page) => {
      const html = await render(page);
      expect(text(html)).toContain(`© 2026 ${COMPANY.legalName}`);
      expect(html).toContain('href="/terms/2026-12-10"');
      expect(html).toContain('href="/privacy"');
      expect(html).not.toMatch(/Refunds|Shipping|\bRex\b/);
      expect(text(html)).toContain('15 minutes free every day. No card.');
    },
  );
});

describe('a legal page', () => {
  it('lays out the app’s terms whole: the title, the version line, every section in “On this page”', async () => {
    const { readFileSync } = await import('node:fs');
    const { resolve } = await import('node:path');
    const { parseLegal } = await import('../legal/parse');
    const { LegalPage } = await import('./LegalPage');
    const doc = parseLegal(readFileSync(resolve(__dirname, '../../../learner/public/legal/terms-2026-12-10.html'), 'utf8'))!;
    const html = await render((p) => LegalPage({ ...p, doc }));
    const t = text(html);
    expect(t).toContain('Terms of use');
    expect(t).toContain('Version 2026-12-10');
    for (const s of doc.sections) {
      expect(html).toContain(`id="${s.id}"`);
      expect(html).toContain(`href="#${s.id}"`);
    }
    expect(html.match(/<h1/g)).toHaveLength(1);
  });
});
