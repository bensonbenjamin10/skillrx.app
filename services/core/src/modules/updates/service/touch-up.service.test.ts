import { type ClaimCheck, type UpdateDocument, updatePlaces } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import shipped from '../../../../../../content/updates/who-sepsis-guideline-2026.json';
import { short } from '../domain/claims';
import { UpdatesCheckingService } from './checking.service';
import { UpdatesTouchUpService } from './touch-up.service';

const document = shipped as unknown as UpdateDocument;
const places = updatePlaces(document);
const change = places.find((p) => p.at === 'change')!;
const label = places.find((p) => p.at.includes('.drawn.') && places.filter((q) => q.words === p.words).length === 1)!;
const look = (id: string, words: string): ClaimCheck => ({ id, text: short(words), state: 'look', why: 'Firmer than the original', quote: null, url: null, sourceName: 'WHO' });
const was = { document, claims: [look('line-a', change.words), look('line-b', label.words)] };

const touch = async (changes: unknown, after: ClaimCheck[] | null) => {
  const read: UpdateDocument[] = [];
  const ai = { structured: async () => (typeof changes === 'string' ? { ok: false, code: changes } : { ok: true, value: { changes } }) };
  const service = new UpdatesTouchUpService(ai as never, { second: async (d: UpdateDocument) => (read.push(d), after) } as never, {} as never, {} as never);
  return { res: await service.touchUp(was, new Map([['u', 'Words']])), read };
};
const at = (d: UpdateDocument, where: string) => updatePlaces(d).find((p) => p.at === where)!.words;

describe('the last doubted lines of a draft', () => {
  it('are put right where they stand, words on a drawing too, and nothing else moves', async () => {
    const { res } = await touch([{ at: 'change', words: 'Consider it in adults.' }, { at: label.at, words: 'New' }], []);
    expect(res).toMatchObject({ claims: [], tried: true });
    expect(updatePlaces(res.document).filter((p, i) => p.words !== places[i]!.words).map((p) => [p.at, p.words]).sort()).toEqual([['change', 'Consider it in adults.'], [label.at, 'New']].sort());
  });
  it('keeps the good changes when another names a place it was not given, or outgrows its room', async () => {
    const { res } = await touch([{ at: 'title', words: 'Another title' }, { at: label.at, words: `${label.words} and more` }, { at: 'change', words: 'Consider it in adults.' }], [look('line-b', label.words)]);
    expect([at(res.document, 'title'), at(res.document, label.at), at(res.document, 'change')]).toEqual([document.title, label.words, 'Consider it in adults.']);
  });
  it('leaves the draft as it was when a new reading finds as much to doubt, or cannot be made', async () => {
    expect((await touch([{ at: 'change', words: 'Give it to everyone, always.' }], [look('line-c', 'x'), look('line-b', label.words)])).res).toEqual({ ...was, tried: true });
    expect((await touch([{ at: 'change', words: 'Give it to everyone, always.' }], null)).res).toEqual({ ...was, tried: false });
  });
  it('asks for no second reading when nothing changed, and is tried again when the model gave no answer', async () => {
    expect(await touch([], [])).toEqual({ res: { ...was, tried: true }, read: [] });
    expect((await touch('AI_RATE_LIMITED', [])).res).toEqual({ ...was, tried: false, down: true });
    expect((await touch('AI_TIMEOUT', [])).res).toEqual({ ...was, tried: false });
  });
  it('takes no new number, in digits or in words, and no letter the database refuses', async () => {
    for (const words of ['Treat for 999 days.', 'Treat for eleven days.']) expect((await touch([{ at: 'change', words }], [])).read).toEqual([]);
    expect(at((await touch([{ at: 'change', words: 'Consider it\u0000in adults.' }], [])).res.document, 'change')).toBe('Consider it in adults.');
  });
  it('offers no wrong answer of the quick check, and no figure a bar is drawn from', async () => {
    const wrong = places.filter((p) => (/^Quick check, answer/.test(p.where) && !p.where.endsWith('(right)')) || /\.(shown|value)$/.test(p.at));
    const quiz: UpdateDocument = { ...document, blocks: [...document.blocks, { id: 'quiz', type: 'check', question: 'What is the first step here?', options: ['Give fluid now', 'Wait for a day', 'Send them home'], right: 0, why: 'The guideline says so.' }] } as UpdateDocument;
    let prompt = '';
    const ai = { structured: async (r: { prompt: string }) => ((prompt = r.prompt), { ok: true, value: { changes: [] } }) };
    const lines = [look('line-1', 'Wait for a day'), look('line-2', 'Give fluid now'), ...wrong.map((p, i) => look(`line-w${i}`, p.words))];
    await new UpdatesTouchUpService(ai as never, {} as never, {} as never, {} as never).touchUp({ document: quiz, claims: lines }, new Map([['u', 'Words']]));
    expect(prompt).toContain('quiz.option.1');
    expect(prompt).not.toContain('quiz.option.2');
    for (const p of wrong) expect(prompt).not.toContain(`"${p.at}"`);
  });
  it('keeps a doubt about words that still stand, though the new reading missed it', async () => {
    const ai = { available: true, structured: async (r: { purpose: string }) => ({ ok: true, value: r.purpose === 'updates.touch' ? { changes: [{ at: 'change', words: 'Consider it in adults.' }] } : { doubts: [] } }) };
    const checking = new UpdatesCheckingService({} as never, ai as never);
    const originals = new Map([[document.source.url, document.claims.map((c) => c.quote).join(' ')]]);
    const start = (await checking.second(document, originals))!;
    const res = await new UpdatesTouchUpService(ai as never, checking, {} as never, {} as never).touchUp({ document, claims: [...start, ...was.claims] }, originals);
    expect(at(res.document, 'change')).toBe('Consider it in adults.');
    expect(res.claims.filter((c) => c.id.startsWith('line-')).map((c) => [c.text, c.why])).toEqual([[label.words, 'Firmer than the original']]);
  });
});
