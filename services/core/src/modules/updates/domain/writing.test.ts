import { Slug } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { STOCK_HEROES } from './stock';
import { documentOf, type FlatPart, type FlatUpdate, type Pictures, slugOf, type WriteFrom, writePrompt } from './writing';

const bare: Pictures = { hero: STOCK_HEROES.trial, figures: new Map(), film: null };

const at = { publishedOn: '2026-12-16' };

describe('the address of an update the engine wrote', () => {
  it('is whole words of its title and the day, and always one the contract takes', () => {
    // The engine's first real run (25 Dec 2026) failed on a title like this one: its slug was longer than 64.
    expect(slugOf(at, 'Oseltamivir did not lower deaths in critically ill patients with influenza')).toBe('oseltamivir-did-not-lower-deaths-in-critically-ill-2026-12-16');
    const title = 'Early noradrenaline through a peripheral line lowers mortality in septic shock, says a trial of extracorporeal oxygenation';
    for (let n = 1; n <= title.length; n++) expect(Slug.safeParse(slugOf(at, title.slice(0, n))).success, title.slice(0, n)).toBe(true);
    expect(Slug.safeParse(slugOf(at, 'x'.repeat(110))).success).toBe(true);
    expect(slugOf(at, 'सेप्सिस')).toBe('update-2026-12-16');
  });
});

const part = (p: Partial<FlatPart>): FlatPart => ({ type: 'para', text: null, items: null, columns: null, fresh: null, rows: null, idea: null, caption: null, steps: null, value: null, unit: null, bars: null, options: null, right: null, ...p });
const from: WriteFrom = {
  find: { id: 'f', specialtyId: 'general-medicine', sourceName: 'Lancet', url: 'https://example.org/a', textUrl: null, title: 'A trial of fluids', snippet: '', publishedOn: '2026-12-16', india: false, state: 'chosen', text: null },
  subject: 'Medicine',
  notes: [{ slug: 'sepsis-management', title: 'Sepsis' }],
  original: 'Words of the original.',
  sentBack: null,
};
const flat = (change: Partial<FlatUpdate> = {}): FlatUpdate => ({
  worth: true, why: '', kind: 'trial', india: false, title: 'Fluids in small amounts did as well', summary: 'A trial compared small and large amounts of fluid in adults.', change: 'Give 5 – 10 mL for each kg, then look again.', heroIdea: 'A drip',
  film: { alt: 'Film: fluid in small amounts', scenes: (['ocean', 'ember', 'dusk'] as const).map((look, i) => ({ look, title: `Point ${['one', 'two', 'last'][i]}.`, line: 'Small amounts — slowly', say: 'Give fluid in small amounts and look at the patient after each one.', idea: 'A drip' })) },
  parts: [part({ text: 'This was a trial in adults — not in children.' }), part({ type: 'list', items: ['Not in pregnancy', ' '] })],
  claims: [{ text: '5 to 10 mL/kg', quote: 'fluid at 5 to 10 mL/kg was given' }],
  notes: [{ slug: 'sepsis-management', line: 'The first hour' }, { slug: 'sepsis-management', line: 'Again' }, { slug: 'made-up', line: 'None' }],
  ...change,
});

describe('the model’s answer as an update', () => {
  it('keeps a range a range, a list of one as a line, and a note once', () => {
    const got = documentOf(flat(), from, bare, null);
    expect(got).toMatchObject({ ok: true, document: { change: 'Give 5 to 10 mL for each kg, then look again.', blocks: [{ text: 'This was a trial in adults, not in children.' }, { type: 'para', text: 'Not in pregnancy' }], notes: [{ slug: 'sepsis-management', line: 'The first hour' }] } });
  });
  it('has a number, a chart and a check of its own, and refuses a bar that says another number', () => {
    const chart = (shown: string) => part({ type: 'chart', text: 'Deaths by day 28', unit: 'patients', bars: [{ group: null, label: 'Small', value: 5, shown, tone: 'new' }, { group: null, label: 'Large', value: 10, shown: '10', tone: 'old' }] });
    const parts = (shown: string) => [part({ type: 'number', value: '5 – 10', unit: 'mL/kg', text: 'In adults only.' }), chart(shown), part({ type: 'check', text: 'What comes after each bolus?', options: ['Another one', 'A look at the patient'], right: 2, caption: 'The patient is looked at again after each.' })];
    expect(documentOf(flat({ parts: parts('5') }), from, bare, null)).toMatchObject({ ok: true, document: { blocks: [{ value: '5 to 10', unit: 'mL/kg' }, { bars: [{ value: 5 }, { value: 10 }] }, { right: 1 }] } });
    expect(documentOf(flat({ parts: parts('6') }), from, bare, null)).toMatchObject({ ok: false });
  });
  it('when refused, is given back to the model with what was wrong', () => {
    const long = flat({ summary: 'word '.repeat(60) });
    const got = documentOf(long, from, bare, null);
    if (got.ok) throw new Error('a summary of 300 letters is refused');
    const prompt = writePrompt(from, got.issues, long);
    expect(prompt).toContain('summary:');
    expect(prompt).toContain(JSON.stringify(long));
  });
});
