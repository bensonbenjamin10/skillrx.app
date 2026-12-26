import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { UpdateDocument, type PublicPathPreview, type PublicPlansResponse } from '@skillrx/contracts';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { SiteConfig } from '../config';
import { NOTE_CASES } from '../data/note-cases';
import { PREVIEW } from '../data/preview.fixture';
import type { PublicSource } from '../data/source';
import { DOWN, published } from '../data/source.fixture';
import { HomePage } from './HomePage';
import { NotesPage } from './notes/NotesPage';
import { UpdatePage } from './updates/UpdatePage';
import { UpdatesPage } from './updates/UpdatesPage';

const config: SiteConfig = { apiUrl: 'https://api.test', appUrl: 'https://app.test', indexable: false, siteUrl: 'https://site.test', websiteKey: null, clientIpHeader: null, adMeasurement: false, waitlist: false, pen: false, problems: [] };
const now = new Date('2026-12-25T20:00:00Z');
const PLANS = { plans: [], benefits: [], checkoutAvailable: false, freeMinutesPerDay: 15 } as PublicPlansResponse;
const UP: PublicSource = { ...DOWN, plans: async () => PLANS, pathPreview: async () => PREVIEW };
const SEPSIS = published(UpdateDocument.parse(JSON.parse(readFileSync(resolve(__dirname, '../../../../content/updates/who-sepsis-guideline-2026.json'), 'utf8'))));

const home = async (source: PublicSource = UP, with_: Partial<SiteConfig> = {}) => renderToStaticMarkup(await HomePage({ config: { ...config, ...with_ }, source, now }));
const text = (html: string) => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/\s+/g, ' ');

describe('the home page', () => {
  it('opens on a note, its passage before its question', async () => {
    const t = text(await home());
    const c = NOTE_CASES[0]!;
    expect(t.indexOf('Finish the whole textbook before your exam.')).toBeGreaterThan(-1);
    expect(t.indexOf(c.heading)).toBeLessThan(t.indexOf(c.question.stem));
    expect(t).not.toContain(c.question.cue); // the answer waits for a pick
  });

  it('lays the plan on the server at 45 minutes, with the days she would start on', async () => {
    const t = text(await home());
    expect(t).toContain('At 45 minutes a day you finish all 5 Medicine notes');
    expect(t).toMatch(/Your first note Fever of unknown origin 15 minutes Then Community-acquired pneumonia And then Infective endocarditis/);
    expect(t).toMatch(/I am a.*Specialty.*Year of residency.*Exam.*Reading each day/);
  });

  it('offers the open specialty for one with no notes, and lays no plan over them', async () => {
    const closed: PublicPathPreview = { ...PREVIEW, chosen: { ...PREVIEW.chosen, specialtyId: 'general-surgery' }, live: { count: 0, line: '' }, tonight: null, upNext: [] };
    const t = text(await home({ ...UP, pathPreview: async () => closed }));
    expect(t).toContain('General Surgery isn’t open yet.');
    expect(t).toContain('Plan General Medicine instead');
    expect(t).not.toMatch(/At \d+ minutes a day|Your first note F/);
  });

  it('with the API down: every section still stands, says so in one line, and Start free works', async () => {
    const html = await home(DOWN);
    const t = text(html);
    expect(t).toContain('The planner isn’t loading right now.');
    expect(t).toContain('Reading is free every day. No card.');
    expect(t).toContain('See all the notes');
    expect(t).not.toMatch(/New evidence|Which exams can it plan for|null|NaN|undefined/);
    expect(html).toContain('href="https://app.test/sign-in"');
  });

  it('shows the pen only once it is on for doctors', async () => {
    expect(await home()).not.toContain('pen.mp4');
    expect(await home(UP, { pen: true })).toContain('pen.mp4');
  });

  it('shows the See plans button only once a plan can be bought', async () => {
    expect(text(await home())).not.toContain('See plans');
    expect(text(await home({ ...UP, plans: async () => ({ ...PLANS, checkoutAvailable: true }) }))).toContain('See plans');
  });

  it('plays the newest updates that have a film, and leaves out one withdrawn between the two reads', async () => {
    const cards = [SEPSIS, { ...SEPSIS, slug: 'withdrawn', title: 'Withdrawn' }, { ...SEPSIS, slug: 'no-film', title: 'No film here', media: null }];
    const t = text(await home({ ...UP, updates: async () => ({ updates: cards }), update: async (slug) => (slug === SEPSIS.slug ? SEPSIS : 'gone') }));
    expect(t).toContain('New evidence, in under a minute');
    expect(t).toContain(SEPSIS.title);
    expect(t).not.toMatch(/Withdrawn|No film here/);
  });

  it('names no doctor, textbook or price, and leads only into the app or this site', async () => {
    const html = await home(UP, { pen: true });
    expect(text(html)).not.toMatch(/\bRex\b|\bDr\.? [A-Z]|Benson|Harrison|Bailey|Williams|₹/);
    for (const [, h] of html.matchAll(/href="([^"]+)"/g)) expect(h).toMatch(/^(\/|#(main|plan|inside|cost)$|https:\/\/app\.test\/)/);
    for (const id of ['plan', 'inside', 'cost']) expect(html).toContain(`id="${id}"`);
    expect(html.match(/<h1/g)).toHaveLength(1);
  });
});

describe('all notes', () => {
  const NOTES = { subjects: [{ id: 'general-medicine', name: 'Medicine', count: 8, parts: [{ title: 'Fever', notes: Array.from({ length: 8 }, (_, i) => ({ slug: `n${i}`, title: `Note ${i}`, minutes: 10 + i, names: [] })) }] }] };
  it('has every title in the page, the seventh on behind its button', () => {
    const html = renderToStaticMarkup(NotesPage({ config, notes: NOTES, now }));
    for (const n of NOTES.subjects[0]!.parts[0]!.notes) expect(html).toContain(n.title);
    expect(html.match(/<li hidden=""/g)).toHaveLength(2);
    expect(text(html)).toContain('Show all 8');
  });
  it('says the list is not loading, never that there are no notes', () => {
    expect(text(renderToStaticMarkup(NotesPage({ config, notes: null, now })))).toContain('The list isn’t loading right now.');
  });
});

describe('daily updates', () => {
  it('lists each with its source and day, and tells an outage from an empty list', () => {
    const page = (updates: Parameters<typeof UpdatesPage>[0]['updates']) => renderToStaticMarkup(UpdatesPage({ config, updates, now }));
    expect(page({ updates: [SEPSIS] })).toContain(`href="/updates/${SEPSIS.slug}"`);
    expect(text(page(null))).toContain('aren’t loading');
    expect(text(page({ updates: [] }))).toContain('No updates yet.');
  });
  it('shows an update whole, where it comes from and when it was checked, naming no doctor', () => {
    const html = renderToStaticMarkup(UpdatePage({ config, update: { ...SEPSIS, corrected: true, corrections: [{ at: '2026-12-22T04:00:00.000Z', changes: [{ where: 'Text', was: '60 mL', now: '30 mL' }] }] }, now }));
    const t = text(html);
    for (const b of SEPSIS.blocks) if (b.type === 'para' || b.type === 'heading') expect(t).toContain(b.text.replace(/\s+/g, ' '));
    expect(html).toContain(`href="${SEPSIS.source.url}"`);
    expect(t).toContain('Checked by a doctor on 20 December 2026.'); // 2 am in India
    expect(t).toMatch(/Corrections 22 December 2026 Text: 60 mL 30 mL/);
    expect(t).not.toContain('Correct answer');
    expect(html).toContain('"@type":"Article"');
  });
});
