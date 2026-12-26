import { describe, expect, it } from 'vitest';
import { answerable, FAQ, faqFacts, PLANS_FAQ } from '../data/faq';
import { llmsText } from './llms';
import { pageMetadata, SHARE_IMAGE } from './metadata';
import { PREVIEW } from '../data/preview.fixture';
import { AI_CRAWLERS, robotsFor } from './robots';
import { faqPage, organization, scriptJson, website } from './structured-data';

const site = 'https://skillrx.app';

describe('robots', () => {
  it('keeps every crawler out until the site is indexable', () => {
    expect(robotsFor(false, site)).toEqual({ rules: { userAgent: '*', disallow: '/' } });
  });
  it('once indexable, lets search and AI crawlers in, not the plumbing, and names the sitemap', () => {
    const r = robotsFor(true, site);
    const rules = r.rules as { userAgent: string | string[]; allow: string; disallow: string[] }[];
    expect(rules[1]!.userAgent).toEqual([...AI_CRAWLERS]);
    expect(rules[1]!.userAgent).toEqual(expect.arrayContaining(['OAI-SearchBot', 'Claude-SearchBot', 'PerplexityBot', 'GPTBot', 'ClaudeBot', 'Google-Extended']));
    for (const rule of rules) expect(rule).toMatchObject({ allow: '/', disallow: ['/plan-preview/', '/healthz'] });
    expect(r.sitemap).toBe('https://skillrx.app/sitemap.xml');
  });
});

describe('structured data', () => {
  it('names the organisation and the site, with no person in it', () => {
    const json = JSON.stringify([organization(site), website(site)]);
    expect(organization(site)).toMatchObject({ '@type': 'Organization', name: 'SkillRx', url: 'https://skillrx.app/' });
    expect(website(site).publisher).toEqual({ '@id': 'https://skillrx.app/#organization' });
    expect(json).not.toMatch(/Person|Dr\.|Rex/);
    expect(json).not.toMatch(/price/i);
  });
  const known: Parameters<typeof answerable>[1] = { freeMinutes: 15, exams: ['NEET PG'], subjects: ['General Medicine'], checkout: false };
  const unknown: typeof known = { freeMinutes: null, exams: [], subjects: [], checkout: false };
  it('repeats the page\'s questions and answers word for word', () => {
    const items = answerable(FAQ, known);
    const f = faqPage(items) as unknown as { mainEntity: { name: string; acceptedAnswer: { text: string } }[] };
    expect(f.mainEntity.map((q) => q.name)).toEqual(items.map((q) => q.question));
    expect(f.mainEntity[0]!.acceptedAnswer.text).toBe(items[0]!.answer);
  });
  it('leaves out a question whose answer is not known', () => {
    const ids = (facts: typeof known, list = FAQ) => answerable(list, facts).map((q) => q.id);
    expect(ids(known)).toEqual(['pay', 'checks', 'subjects', 'exams', 'missed', 'rx']);
    expect(ids(unknown)).toEqual(['pay', 'checks', 'missed', 'rx']);
    expect(ids(unknown, PLANS_FAQ)).toEqual(['renew', 'refund', 'rx']);
  });
  it('says where the prices are only once a plan can be bought', () => {
    const pay = (facts: typeof known) => answerable(FAQ, facts)[0]!.answer;
    expect(pay(known)).toBe('A plan removes the 15-minute limit. Prices will be shown here before launch.');
    expect(pay({ ...unknown, checkout: true })).toBe('A plan removes the daily limit. The prices are on the Plans page.');
  });
  it('words the exams from the real catalogue, in sentence case, and the subjects from those with notes', () => {
    const exams = ['Exit exam', 'MBBS university exam', 'NEET PG', 'USMLE Step 1'];
    expect(answerable(FAQ, { ...known, exams }).find((q) => q.id === 'exams')!.answer).toBe('Exit exam, MBBS university exam, NEET PG and USMLE Step 1.');
    expect(faqFacts(null, PREVIEW)).toEqual({ freeMinutes: null, exams: ['exit exam', 'NEET PG'], subjects: ['General Medicine'], checkout: false });
    expect(faqFacts(null, null)).toEqual(unknown);
  });
  it('cannot close its script tag', () => {
    const out = scriptJson({ '@context': 'https://schema.org', '@type': 'Thing', name: '</script><script>x()</script>' });
    expect(out).not.toContain('<');
    expect(JSON.parse(out).name).toBe('</script><script>x()</script>');
  });
});

describe('llms.txt', () => {
  const facts = { siteUrl: site, appUrl: 'https://app.skillrx.app/', freeMinutes: 15, live: { count: 1240, subjects: ['General Medicine', 'General Surgery'] } };
  it('says what SkillRx is with the server\'s numbers, and lists the pages', () => {
    const t = llmsText(facts);
    expect(t.startsWith('# SkillRx\n\n> ')).toBe(true);
    expect(t).toContain('15 minutes of reading a day');
    expect(t).toContain('- Live now: 1240 notes, in General Medicine, General Surgery.');
    expect(t).toContain('(https://skillrx.app/notes)');
    expect(t).toContain('(https://app.skillrx.app/sign-in)');
  });
  it('claims no number it was not given, and never writes "Rex"', () => {
    const t = llmsText({ ...facts, freeMinutes: null, live: null });
    expect(t).toContain('some reading every day');
    expect(t).not.toMatch(/live now|Rex|Dr\./i);
  });
});

describe('page metadata', () => {
  it('sets every key a page needs, so nothing falls back to the home page', () => {
    const m = pageMetadata({ title: 'Plans: SkillRx', description: 'd', path: '/plans' });
    expect(m.alternates).toEqual({ canonical: '/plans' });
    expect(m.openGraph).toMatchObject({ title: 'Plans: SkillRx', url: '/plans', siteName: 'SkillRx' });
    expect(m.twitter).toMatchObject({ card: 'summary_large_image', title: 'Plans: SkillRx', description: 'd', images: [SHARE_IMAGE] });
    expect(m.openGraph).toMatchObject({ images: [SHARE_IMAGE] });
  });
});
