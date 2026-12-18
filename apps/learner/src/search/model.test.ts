import type { SearchNoteHit, SearchQuestionHit, SearchResponse } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { morePage, noteRow, pageOf, questionRow, resultsHead, rxWords, scopeFrom, searchWords } from './model';

const note = (block: string, over: Partial<SearchNoteHit> = {}): SearchNoteHit => ({
  topic: { slug: 'fuo', title: 'Fever of unknown origin' },
  chapter: { number: 20, title: 'Fever' },
  anchor: { block, part: null },
  blockType: 'text',
  section: 'Causes › The four causes',
  excerpt: 'Fever spikes + salmon rash + ferritin',
  matches: [[29, 37]],
  page: null,
  matchedBy: 'keyword',
  ...over,
});
const question = (id: string): SearchQuestionHit => ({ topic: { slug: 'fuo', title: 'Fever of unknown origin' }, questionId: id, block: 'q1', section: null, excerpt: 'A 30-year-old…', matches: [], matchedBy: 'both' });
const section = <T,>(items: T[], next: string | null = null, state: 'ok' | 'no_match' | 'unavailable' = 'ok') => ({ state, items, next });

describe('Search rows', () => {
  it('names a passage by its kind and the section by its last step', () => {
    expect(noteRow(note('b1'))).toMatchObject({ kicker: 'Section · Fever of unknown origin', title: 'The four causes', block: 'b1' });
    expect(noteRow(note('b2', { blockType: 'trap', section: null }))).toMatchObject({ kicker: 'Trap · Fever of unknown origin', title: 'Fever of unknown origin' });
    expect(questionRow(question('x'))).toMatchObject({ kind: 'question', kicker: 'Question · Fever of unknown origin', title: null, block: 'q1' });
  });

  it('titles a callout by its own title, under its kind, section and note; a wrong answer says so', () => {
    const own = { text: 'Still’s is a diagnosis of exclusion', matches: [[0, 7]] as [number, number][] };
    expect(noteRow(note('b3', { blockType: 'trap', blockTitle: own }))).toMatchObject({ kicker: 'Trap · The four causes · Fever of unknown origin', title: 'Still’s is a diagnosis of exclusion', titleMatches: [[0, 7]] });
    expect(noteRow(note('b4', { blockType: 'trap', blockTitle: null })).titleMatches).toEqual([]);
    expect(questionRow({ ...question('y'), standing: 'wrong' }).kicker).toBe('Question · Fever of unknown origin · got it wrong');
    expect(questionRow({ ...question('z'), standing: 'right' }).kicker).toBe('Question · Fever of unknown origin');
  });

  it('lists notes then questions in All, with no cursor; one scope keeps its cursor', () => {
    const r: SearchResponse = { book: "Harrison's 21e", degraded: false, notes: section([note('b1')], 'n2'), questions: section([question('x')], 'q2') };
    const all = pageOf(r, 'all');
    expect(all.rows.map((x) => x.kind)).toEqual(['note', 'question']);
    expect(all.next).toBeNull();
    expect(all.more).toEqual({ notes: true, questions: true });
    expect(resultsHead(all)).toBe('Results · 2+');
    expect(pageOf({ ...r, questions: undefined }, 'notes').next).toBe('n2');
    expect(pageOf({ ...r, notes: undefined }, 'questions').rows).toHaveLength(1);
  });

  it('a search that could not run is told apart from nothing found', () => {
    expect(pageOf({ book: null, degraded: false, notes: section([], null, 'unavailable'), questions: section([], null, 'unavailable') }, 'all').unavailable).toBe(true);
    expect(pageOf({ book: null, degraded: false, notes: section([], null, 'no_match'), questions: section([], null, 'unavailable') }, 'all').unavailable).toBe(false);
    expect(pageOf({ book: null, degraded: false }, 'saved').unavailable).toBe(true);
  });

  it('a further page adds only rows not yet listed, and the head says more can come', () => {
    const one = pageOf({ book: null, degraded: false, notes: section([note('b1'), note('b2')], 'c') }, 'notes');
    const two = morePage(one, pageOf({ book: null, degraded: false, notes: section([note('b2'), note('b3')]) }, 'notes'));
    expect(two.rows.map((r) => r.block)).toEqual(['b1', 'b2', 'b3']);
    expect(resultsHead(one)).toBe('Results · 2+');
    expect(resultsHead(two)).toBe('Results · 3');
  });

  it('reads the scope and the words', () => {
    expect(scopeFrom('saved')).toBe('saved');
    expect(scopeFrom('concepts')).toBe('all');
    expect(scopeFrom(undefined)).toBe('all');
    expect(searchWords('  duke   criteria ')).toBe('duke criteria');
  });
});

describe('rxWords', () => {
  it('takes the words of the search that answered, not the words being typed', () => {
    expect(rxWords({ state: 'ready', key: 'all:ferritin' }, '')).toBe('ferritin');
    expect(rxWords({ state: 'ready', key: 'notes:a: b' }, 'x')).toBe('a: b');
  });
  it('keeps the last answered words while another search is looked for', () => {
    expect(rxWords({ state: 'looking' }, 'ferritin')).toBe('ferritin');
  });
  it('has nothing to sum up once nothing answers', () => {
    for (const state of ['idle', 'failed', 'offline']) expect(rxWords({ state }, 'ferritin')).toBe('');
  });
});
