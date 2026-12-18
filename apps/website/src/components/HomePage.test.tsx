import type { PublicPathPreview, PublicPlansResponse, PublicPreviewParams } from '@skillrx/contracts';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { SiteConfig } from '../config';
import { PREVIEW } from '../data/preview.fixture';
import type { PublicSource } from '../data/source';
import { HomePage } from './HomePage';

const config: SiteConfig = { apiUrl: 'https://api.test', appUrl: 'https://app.test', indexable: false, siteUrl: 'https://site.test', websiteKey: null, clientIpHeader: null, adMeasurement: false, waitlist: false, problems: [] };
const PLANS: PublicPlansResponse = {
  plans: [
    { id: 'year', name: 'Yearly', period: 'year', priceInr: 3999, perMonthInr: 333, perDayInr: 11, recommended: true, note: 'Paid once for a year' },
    { id: 'month', name: 'Monthly', period: 'month', priceInr: 499, perMonthInr: 499, perDayInr: 17, recommended: false, note: 'Paid once for a month' },
  ],
  benefits: ['Unlimited notes and questions', 'Every explanation', 'Phone, tablet and web'],
  checkoutAvailable: false,
  freeMinutesPerDay: 15,
};

const render = async (plans: PublicPlansResponse | null) =>
  renderToStaticMarkup(await HomePage({ config, source: { plans: async () => plans, pathPreview: async () => null, pathPreviewFor: async () => null, askDemo: async () => ({ kind: 'unavailable' as const }) }, now: new Date('2026-12-13T12:00:00Z') }));
const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

describe('the home page', () => {
  it('shows the prices and benefits the API sends, and no button that cannot work while checkout is closed', async () => {
    const t = text(await render(PLANS));
    expect(t).toContain('₹3,999 a year');
    expect(t).toContain('or ₹499 a month');
    for (const b of PLANS.benefits) expect(t).toContain(b);
    expect(t).toContain('15 minutes of reading a day');
    expect(t).toContain('Plans open soon');
    expect(t).not.toContain('Choose a plan');
  });

  it('offers "Choose a plan" once web checkout is open', async () => {
    expect(text(await render({ ...PLANS, checkoutAvailable: true }))).toContain('Choose a plan');
  });

  it('says so in one line when the API cannot be reached, and still offers Start free', async () => {
    const html = await render(null);
    expect(text(html)).toContain('Prices are not loading right now.');
    expect(html).toContain('href="https://app.test/sign-in"');
    expect(text(html)).toContain('What doctors ask us'); // answers that need no number still show (review of PR 134, L5)
    expect(text(html)).toContain('you get free reading');
    expect(text(html)).not.toContain('Which exams does it plan for?');
  });

  it('labels the stored plan an example, and claims no questions a visitor cannot ask', async () => {
    const t = text(await render(PLANS));
    expect(t).toContain('Example plan');
    expect(t).not.toMatch(/Three questions here|of 3 left|Ask about this note/);
  });

  it('names no doctor and never writes "Rex" (Benson, 13 Dec 2026)', async () => {
    const t = text(await render(PLANS));
    expect(t).not.toMatch(/\bRex\b|\bDr\.? [A-Z]|Benson|Reviewed by/);
  });

  it('every door leads into the app or to a section of this page', async () => {
    const hrefs = [...(await render(PLANS)).matchAll(/href="([^"]+)"/g)].map((m) => m[1]!);
    for (const h of hrefs) expect(h).toMatch(/^(\/|#(main|plan|try-rx|skillrx-way|plans)$|https:\/\/app\.test\/)/);
    for (const id of ['plan', 'try-rx', 'skillrx-way', 'plans']) expect(await render(PLANS)).toContain(`id="${id}"`);
  });
});

describe('the plans section at its edges', () => {
  it('a server with no free minutes says free reading without a number; a month-only server still shows its plan', async () => {
    const t = text(await render({ ...PLANS, freeMinutesPerDay: 0, plans: [PLANS.plans[1]!] }));
    expect(t).toContain('Free reading every day');
    expect(t).not.toContain('0 minutes');
    expect(t).toContain('₹499 a month');
  });
});

describe('the live plan card', () => {
  const renderWith = async (preview: PublicPathPreview | null, plans: PublicPlansResponse | null = PLANS) =>
    text(renderToStaticMarkup(await HomePage({ config, source: { plans: async () => plans, pathPreview: async () => preview, pathPreviewFor: async () => preview, askDemo: async () => ({ kind: 'unavailable' as const }) }, now: new Date('2026-12-13T12:00:00Z') })));

  it('shows the server plan as "Your plan", with its answers to change', async () => {
    const t = await renderWith(PREVIEW);
    expect(t).toContain('Your plan');
    expect(t).not.toContain('Example plan');
    expect(t).toMatch(/I am a.*Specialty.*Year of residency.*Each night/);
    expect(t).toMatch(/Tonight’s dose Resident · Medicine Rx Fever of unknown origin Sig: one note tonight, 15 min\. Then Community-acquired pneumonia on Monday\./);
    expect(t).toContain('Start tonight’s dose');
  });

  it('with nothing live: no Tonight, no Up next, and the button says Start free', async () => {
    const t = await renderWith({ ...PREVIEW, tonight: null, upNext: [], live: { count: 0, line: 'Medicine notes are being written.' } });
    expect(t).not.toMatch(/Tonight’s dose|Sig:|Start tonight/);
    expect(t).toContain('Medicine notes are being written.');
  });

  it('above the free minutes the foot says so', async () => {
    const t = await renderWith({ ...PREVIEW, chosen: { ...PREVIEW.chosen, dailyMinutes: 45 } });
    expect(t).toContain('Free for 15 minutes a day. No card.');
  });

  it('falls back to the stored example when the preview cannot be read', async () => {
    expect(await renderWith(null)).toContain('Example plan');
  });
});

describe('the Ask Rx demo on the home page', () => {
  const page = async (websiteKey: string | null) =>
    renderToStaticMarkup(
      await HomePage({
        config: { ...config, websiteKey },
        source: { plans: async () => PLANS, pathPreview: async () => null, pathPreviewFor: async () => null, askDemo: async () => ({ kind: 'unavailable' as const }) },
        now: new Date('2026-12-13T12:00:00Z'),
      }),
    );
  it('with the demo off, shows the stored answer and no field', async () => {
    const html = await page(null);
    expect(html).not.toContain('id="ask-rx-demo"');
    expect(text(html)).not.toContain('of 3 left');
  });
  it('with the demo on, offers the field at 3 of 3, the privacy line and the next questions, and never the key', async () => {
    const html = await page('s3cret-key');
    const t = text(html);
    expect(html).toContain('id="ask-rx-demo"');
    expect(t).toContain('3 of 3 left');
    expect(t).toContain('so don’t type patient details');
    expect(t).toContain('a random cookie are kept for 2 days');
    expect(html).toContain('href="/privacy"');
    expect(t).not.toContain('Ask next');
    expect(t).not.toContain('Cookie choices');
    expect(html).not.toContain('s3cret-key');
    expect(t).not.toMatch(/\bRex\b/);
  });
});

describe('the restyled home (boards of 17 Dec 2026)', () => {
  const source = (preview: PublicPathPreview | null, onFor?: (p: PublicPreviewParams) => void): PublicSource => ({
    plans: async () => PLANS,
    pathPreview: async () => preview,
    pathPreviewFor: async (p) => {
      onFor?.(p);
      return { ...PREVIEW, chosen: { ...PREVIEW.chosen, segment: p.segment as PublicPathPreview['chosen']['segment'], specialtyId: null, residencyYear: null }, headline: '9 months' };
    },
    askDemo: async () => ({ kind: 'unavailable' as const }),
  });
  const page = async (preview: PublicPathPreview | null, stage?: string, onFor?: (p: PublicPreviewParams) => void) =>
    renderToStaticMarkup(await HomePage({ config, source: source(preview, onFor), now: new Date('2026-12-13T12:00:00Z'), stage }));

  it('says the live count the API gives, and never a number of its own', async () => {
    expect(text(await page(PREVIEW))).toContain('5 Medicine notes live');
    const none = text(await page({ ...PREVIEW, live: { count: 0, line: 'Medicine notes are being written.' } }));
    expect(none).not.toMatch(/\d+ Medicine notes live/);
    expect(none).toContain('Signed off');
    expect(text(await page(null))).not.toMatch(/notes live/);
  });

  it('opens a door per stage, with the API’s exams, a link to the planner on that stage, and nothing "coming"', async () => {
    const html = await page(PREVIEW);
    const t = text(html);
    expect(t).toContain('Start from where you are.');
    expect(t).toContain('exit exam, paced to your year of residency.');
    expect(t).toContain('NEET PG, to your exam date.');
    expect(html).toContain('href="/?stage=resident#plan-card"');
    expect(html).toContain('href="/?stage=mbbs#plan-card"');
    expect(t).not.toMatch(/\bcoming\b|Surgery and O&amp;G/i);
  });

  it('a door followed without script opens the plan card on its stage', async () => {
    let asked: PublicPreviewParams | null = null;
    const t = text(await page(PREVIEW, 'mbbs', (p) => (asked = p)));
    expect(asked).toEqual({ segment: 'mbbs', specialtyId: '-', residencyYear: '-', examId: '-', minutes: '-' });
    expect(t).toContain('9 months');
    expect(t).toContain('5 Medicine notes live'); // the strip still counts the open subject
  });

  it('ignores a stage the API does not offer', async () => {
    let asked = false;
    await page(PREVIEW, 'astronaut', () => (asked = true));
    expect(asked).toBe(false);
  });

  it('has the SkillRx way, the three steps and the end card, and no WhatsApp button until there is a number', async () => {
    const t = text(await page(PREVIEW));
    expect(t).toContain('The Skill Rx way');
    for (const w of ['Paced to your date', 'Questions inside the reading', 'Your pen in the margin', 'Signed off by a doctor']) expect(t).toContain(w);
    expect(t).toContain('Three steps to tonight’s note.');
    expect(t).toContain('15 minutes of reading every day, no card.');
    expect(t).toContain('Take as prescribed.');
    expect(t).not.toMatch(/WhatsApp number|Ask us on WhatsApp/);
  });
});
