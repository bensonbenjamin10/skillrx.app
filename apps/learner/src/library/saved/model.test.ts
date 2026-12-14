import type { SavedItem } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { emptyOf, filterFrom, hiddenLine, kicker, kindCount, labelCount, matches, shownItems } from './model';

const L1 = '00000000-0000-4000-8000-000000000001';
const L2 = '00000000-0000-4000-8000-000000000002';
const item = (n: number, o: Partial<SavedItem> = {}): SavedItem => ({
  id: `00000000-0000-4000-8000-0000000001${String(n).padStart(2, '0')}`,
  kind: 'section',
  topic: { slug: 'fuo', title: 'Fever of unknown origin' },
  anchor: 'h1',
  fromBlock: 'p1',
  title: `Title ${n}`,
  line: null,
  labelId: L1,
  savedAt: '2026-12-13T00:00:00.000Z',
  state: 'ok',
  standing: null,
  ...o,
});
const items = [item(1, { line: 'GCA + vision: steroids now' }), item(2), item(3, { kind: 'question', standing: 'wrong', labelId: L2, topic: { slug: 'aki', title: 'Acute kidney injury' } }), item(4, { kind: 'question', standing: 'notTried', labelId: null })];
const labels = [{ id: L1, name: 'Night before', colour: 'purple' as const }, { id: L2, name: 'Ward round', colour: 'amber' as const }, { id: '00000000-0000-4000-8000-000000000003', name: 'Confusing', colour: 'blue' as const }];

describe('Library › Saved', () => {
  it('filters by label, Show chip and words, in the server order', () => {
    expect(shownItems(items, { label: null, kind: null, query: '' })).toHaveLength(4);
    expect(shownItems(items, { label: L1, kind: null, query: '' }).map((i) => i.title)).toEqual(['Title 1', 'Title 2']);
    expect(shownItems(items, { label: null, kind: 'questions', query: '' })).toHaveLength(2);
    expect(shownItems(items, { label: null, kind: 'wrong', query: '' })).toHaveLength(1);
    expect(shownItems(items, { label: null, kind: null, query: 'steroids' })).toHaveLength(1);
    expect(matches(items[2]!, 'kidney title')).toBe(true);
  });
  it('counts labels over everything and Show chips under the label', () => {
    expect(labelCount(items, null)).toBe(4);
    expect(labelCount(items, L2)).toBe(1);
    expect(kindCount(items, null, 'sections')).toBe(2);
    expect(kindCount(items, L2, 'wrong')).toBe(1);
    expect(kindCount(items, L1, 'questions')).toBe(0);
  });
  it('names the row', () => {
    expect(kicker(items[0]!)).toBe('Section · Fever of unknown origin');
    expect(kicker(items[2]!)).toBe('Question · Acute kidney injury · got it wrong');
  });
  it('says why a list is empty', () => {
    expect(emptyOf({ items: [], labels, hidden: 0 }, filterFrom({}))?.kind).toBe('none');
    expect(emptyOf({ items: [], labels, hidden: 2 }, filterFrom({}))?.kind).toBe('allHidden');
    expect(emptyOf({ items, labels, hidden: 0 }, { label: labels[2]!.id, kind: null, query: '' })).toEqual({ kind: 'label', title: 'Nothing in Confusing yet', body: 'When you save a section, pick Confusing to put it here.' });
    expect(emptyOf({ items, labels, hidden: 0 }, { label: L1, kind: 'wrong', query: '' })).toEqual({ kind: 'filters', title: 'Nothing matches these filters', body: 'No question you got wrong is in Night before.' });
    expect(emptyOf({ items, labels, hidden: 0 }, { label: null, kind: null, query: 'zzz' })?.kind).toBe('words');
    expect(emptyOf({ items, labels, hidden: 0 }, filterFrom({}))).toBeNull();
  });
  it('words the hidden line', () => {
    expect(hiddenLine(0)).toBeNull();
    expect(hiddenLine(1)).toMatch(/^1 of your saved items is hidden/);
    expect(hiddenLine(2)).toMatch(/^2 of your saved items are hidden/);
  });
  it('reads the filter from the URL', () => {
    expect(filterFrom({ label: L1, kind: 'wrong', q: 'x' })).toEqual({ label: L1, kind: 'wrong', query: 'x' });
    expect(filterFrom({ kind: 'nope' }).kind).toBeNull();
  });
});
