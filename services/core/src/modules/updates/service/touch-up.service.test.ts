import { type ClaimCheck, type UpdateDocument, updatePlaces } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import shipped from '../../../../../../content/updates/who-sepsis-guideline-2026.json';
import { short } from '../domain/claims';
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
    for (const after of [[look('line-c', 'x'), look('line-b', label.words)], null]) expect((await touch([{ at: 'change', words: 'Worse.' }], after)).res).toEqual({ ...was, tried: true });
  });
  it('asks for no second reading when nothing changed, and is tried again only when the model was down', async () => {
    expect(await touch([], [])).toEqual({ res: { ...was, tried: true }, read: [] });
    expect((await touch('AI_RATE_LIMITED', [])).res).toEqual({ ...was, tried: false });
    expect((await touch('AI_BAD_OUTPUT', [])).res).toEqual({ ...was, tried: true });
  });
});
