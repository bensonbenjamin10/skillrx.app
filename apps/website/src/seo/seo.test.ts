import { describe, expect, it } from 'vitest';
import { answerable, FAQ, faqFacts, PLANS_FAQ } from '../data/faq';
import { firstSentence, llmsText } from './llms';
import { pageMetadata, SHARE_IMAGE } from './metadata';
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
  it('repeats the page\'s questions and answers word for word', () => {
    const items = answerable(FAQ, { freeMinutes: 15, exams: ['NEET PG'], subjects: ['Medicine'] });
    const f = faqPage(items) as unknown as { mainEntity: { name: string; acceptedAnswer: { text: string } }[] };
    expect(f.mainEntity.map((q) => q.name)).toEqual(items.map((q) => q.question));
    expect(f.mainEntity[0]!.acceptedAnswer.text).toBe(items[0]!.answer);
  });
  it('leaves out a question whose answer is not settled, and the exams one when the server is down', () => {
    const ids = (facts: Parameters<typeof answerable>[1], list = FAQ) => answerable(list, facts).map((q) => q.id);
    expect(ids({ freeMinutes: 15, exams: ['NEET PG'], subjects: ['Medicine'] })).toEqual(['free', 'checks', 'rx', 'exams', 'renew']);
    expect(ids({ freeMinutes: null, exams: [], subjects: [] })).toEqual(['free', 'checks', 'rx', 'renew']);
    expect(ids({ freeMinutes: null, exams: [], subjects: [] }, PLANS_FAQ)).toEqual(['renew', 'refund', 'rx']);
  });
  it('words the exams answer from the real catalogue, in sentence case', () => {
    const real = ['MBBS university exam', 'NEET PG', 'INI-CET', 'NEET SS', 'Exit exam', 'USMLE Step 1', 'AMC clinical'];
    const exams = answerable(FAQ, { freeMinutes: 15, exams: real, subjects: ['Medicine'] }).find((q) => q.id === 'exams')!.answer;
    expect(exams).toBe(
      'Pick your exam and its date, and SkillRx lays your reading out to that day. You can pick MBBS university exam, NEET PG, INI-CET, NEET SS, exit exam, USMLE Step 1 and AMC clinical. Notes are in Medicine for now.',
    );
  });
  it('names the subject with notes only when the preview chose one that has notes', () => {
    const preview = (specialtyId: string | null, count: number) =>
      ({
        options: { exams: [{ id: 'neet-pg', name: 'NEET PG' }], specialties: [{ id: 'general-medicine', name: 'General Medicine', short: 'Medicine' }] },
        chosen: { specialtyId },
        live: { count, line: '' },
      }) as unknown as Parameters<typeof faqFacts>[1];
    expect(faqFacts(15, preview('general-medicine', 5))).toEqual({ freeMinutes: 15, exams: ['NEET PG'], subjects: ['Medicine'] });
    expect(faqFacts(15, preview('general-medicine', 0)).subjects).toEqual([]);
    expect(faqFacts(15, preview(null, 5)).subjects).toEqual([]);
    expect(faqFacts(null, null)).toEqual({ freeMinutes: null, exams: [], subjects: [] });
  });
  it('cannot close its script tag', () => {
    const out = scriptJson({ '@context': 'https://schema.org', '@type': 'Thing', name: '</script><script>x()</script>' });
    expect(out).not.toContain('<');
    expect(JSON.parse(out).name).toBe('</script><script>x()</script>');
  });
});

describe('llms.txt', () => {
  const facts = { siteUrl: site, appUrl: 'https://app.skillrx.app/', freeMinutes: 15, liveLine: '5 Medicine notes are live now.' };
  it('says what SkillRx is with the server\'s numbers, and lists the pages', () => {
    const t = llmsText(facts);
    expect(t.startsWith('# SkillRx\n\n> ')).toBe(true);
    expect(t).toContain('15 minutes of reading a day');
    expect(t).toContain('- 5 Medicine notes are live now.');
    expect(t).toContain('(https://skillrx.app/plans)');
    expect(t).toContain('(https://app.skillrx.app/sign-in)');
  });
  it('claims no number it was not given, and never writes "Rex"', () => {
    const t = llmsText({ ...facts, freeMinutes: null, liveLine: null });
    expect(t).toContain('some reading every day');
    expect(t).not.toMatch(/live now|Rex|Dr\./);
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
  it('cuts the server\'s live line at the end of its first sentence only', () => {
    expect(firstSentence('5 Medicine notes are live now. Your plan uses the full course.')).toBe('5 Medicine notes are live now.');
    expect(firstSentence('2.5 notes a day. More.')).toBe('2.5 notes a day.');
  });
});
