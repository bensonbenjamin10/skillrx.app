import type { RxAsk, RxSource } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { settled, stopped, withTurn, type Turn } from '../conversation';
import { canFollowUp, cardText, rowOf, SEARCH_RX, searchComposerOf, searchHeaderLine, searchSpoken, searchThread, searchViewOf, sourceGroups, wordMarks, type SearchThread } from './searchThread';

const fuo = { slug: 'fever-of-unknown-origin', title: 'Fever of unknown origin' };
const ie = { slug: 'infective-endocarditis', title: 'Infective endocarditis' };
const ask = (over: Partial<RxAsk> = {}): RxAsk => ({
  askId: '0b0f0a52-6f0e-4f3e-9d8c-1c1b0a000001',
  state: 'answer',
  question: 'ferritin',
  topic: null,
  version: null,
  reading: [],
  answer: { lead: 'In your notes, a ferritin in the thousands points to adult Still’s.', parts: [{ type: 'text', text: 'Ferritin is also one of the first FUO blood tests.' }], marks: [], sources: [], askNext: [] },
  notInNote: null,
  check: null,
  noteChanged: false,
  left: 29,
  reported: false,
  ...over,
});
const turn = (over: Partial<Turn> = {}): Turn => ({ askId: 'a1', question: 'ferritin', ask: ask(), failure: null, startedAt: 0, ...over });
const thread = (turns: Turn[], draft = ''): SearchThread => ({ ...searchThread('ferritin'), turns, draft });
const src = (topic: typeof fuo, label: string): RxSource => ({ topic, label, block: label });

describe('how a turn ends with no note behind it', () => {
  it('reads, answers, or says what the notes do not give', () => {
    expect(searchViewOf(turn({ ask: null }))).toBe('reading');
    expect(searchViewOf(turn())).toBe('answer');
    expect(searchViewOf(turn({ ask: ask({ state: 'notInNote', answer: null, notInNote: { missing: 'Nothing in your notes covers that yet.', says: null, sources: [] } }) }))).toBe('notInNote');
  });
  it('every answer that did not arrive is busy, never a changed note or a lost line (rule 23)', () => {
    expect(searchViewOf(turn({ ask: ask({ state: 'unavailable', answer: null }) }))).toBe('busy');
    expect(searchViewOf(turn({ ask: ask({ state: 'unavailable', answer: null, noteChanged: true }) }))).toBe('busy');
    expect(searchViewOf(turn({ ask: null, failure: 'gone' }))).toBe('busy');
    expect(searchViewOf(turn({ ask: ask({ noteChanged: true }) }))).toBe('answer');
    expect(searchViewOf(turn({ ask: null, failure: 'limit' }))).toBe('limit');
  });
});

describe('the short answer’s slot (board AskSearchTap)', () => {
  it('offers the row until she taps; the day used, a line instead', () => {
    expect(rowOf(thread([]), null)).toBe('ask');
    expect(rowOf(thread([]), 4)).toBe('ask');
    expect(rowOf(thread([]), 0)).toBe('spent');
  });
  it('shows nothing for words too short to search', () => {
    expect(rowOf({ ...searchThread('a'), turns: [] }, 5)).toBe('none');
    expect(rowOf(searchThread(''), 0)).toBe('none');
  });
  it('reads, then shows the answer in the row’s place', () => {
    expect(rowOf(thread([turn({ ask: null })]), 3)).toBe('reading');
    expect(rowOf(thread([turn()]), 0)).toBe('answer');
    expect(rowOf(thread([turn({ ask: ask({ state: 'notInNote', answer: null, notInNote: { missing: 'x', says: null, sources: [] } }) })]), 2)).toBe('notInNote');
  });
  it('could not answer: the row stays; the day used: the line', () => {
    expect(rowOf(thread([turn({ ask: null, failure: 'busy' })]), 3)).toBe('failed');
    expect(rowOf(thread([turn({ ask: null, failure: 'limit' })]), null)).toBe('spent');
    expect(rowOf(thread([turn({ ask: null, failure: 'busy' })]), 0)).toBe('spent');
  });
  it('a follow-up is the short answer’s, never a second slot', () => {
    expect(rowOf(thread([turn(), turn({ askId: 'a2', ask: null })]), 3)).toBe('answer');
  });
  it('says her words in the row', () => expect(SEARCH_RX.ask('ferritin')).toBe('Ask Rx about “ferritin”'));
});

describe('the thread', () => {
  it('try again replaces the failed short answer; a follow-up follows the answered one', () => {
    const failed = thread([turn({ ask: null, failure: 'busy' })]);
    const again = withTurn(failed, turn({ askId: 'a2', ask: null }));
    expect(again.turns.map((t) => t.askId)).toEqual(['a2']);
    expect(again.query).toBe('ferritin');
    const answered = settled(again, 'a2', { ask: ask() });
    expect(canFollowUp(answered)).toBe(true);
    expect(canFollowUp(failed)).toBe(false);
  });
  it('a stopped follow-up puts its question back in the field', () => {
    const t = stopped(thread([turn(), turn({ askId: 'a2', question: 'When is it MAS?', ask: null })]), 'a2');
    expect(t.turns).toHaveLength(1);
    expect(t.draft).toBe('When is it MAS?');
  });
  it('the composer: a follow-up, off while Rx reads, holding a failed question, off offline', () => {
    expect(searchComposerOf(thread([turn()], 'and MAS?'), true)).toEqual({ value: 'and MAS?', disabled: false, placeholder: 'Ask a follow-up…' });
    expect(searchComposerOf(thread([turn(), turn({ askId: 'a2', ask: null })]), true).disabled).toBe(true);
    expect(searchComposerOf(thread([turn(), turn({ askId: 'a2', question: 'Biopsy first?', ask: null, failure: 'busy' })]), true)).toEqual({ value: 'Biopsy first?', disabled: true, placeholder: 'Ask a follow-up…' });
    expect(searchComposerOf(thread([turn()]), false).disabled).toBe(true);
    // A new search's thread has nothing to follow up: the field is off, so Send never lights for nothing.
    expect(searchComposerOf(thread([], 'what about MAS'), true).disabled).toBe(true);
    expect(searchComposerOf(thread([turn({ ask: null, failure: 'busy' })]), true).disabled).toBe(true);
  });
  it('the header reads her notes, plural, and a section once known', () => {
    expect(searchHeaderLine(thread([turn()]), 0)).toBe('Answers only from your notes');
    expect(searchHeaderLine(thread([turn({ ask: null })]), 0)).toBe('Reading your notes…');
    expect(searchHeaderLine(thread([turn({ ask: ask({ state: 'reading', answer: null, reading: [{ topic: fuo, section: 'The four causes', what: 'table' }] }) })]), 0)).toBe('Reading: The four causes');
  });
  it('a screen reader hears the lead, or why there is none', () => {
    expect(searchSpoken(thread([turn()]), 0)).toBe('In your notes, a ferritin in the thousands points to adult Still’s.');
    expect(searchSpoken(thread([turn({ ask: null, failure: 'busy' })]), 0)).toBe('Rx is busy. Try again in a minute.');
    expect(searchSpoken(thread([]), 0)).toBe('');
  });
});

describe('what the slot and the layer draw', () => {
  it('groups sources by note, in the order Rx used them (rule 14)', () => {
    const g = sourceGroups([src(fuo, 'The four causes'), src(ie, 'Duke criteria'), src(fuo, 'The work-up')]);
    expect(g.map((x) => [x.topic.title, x.sources.map((s) => s.label)])).toEqual([
      ['Fever of unknown origin', ['The four causes', 'The work-up']],
      ['Infective endocarditis', ['Duke criteria']],
    ]);
  });
  it('runs the lead and the lines on as one paragraph, leaving a table to the layer', () => {
    const a = ask().answer!;
    expect(cardText({ ...a, parts: [...a.parts, { type: 'compare', columns: ['A', 'B'], rows: [] }, { type: 'point', text: ' Exclude lymphoma. ', mark: null }] })).toBe(
      'In your notes, a ferritin in the thousands points to adult Still’s. Ferritin is also one of the first FUO blood tests. Exclude lymphoma.',
    );
  });
  it('marks her words, whatever their case, merging overlaps', () => {
    expect(wordMarks('Ferritin, ferritin', 'ferritin')).toEqual([
      [0, 8],
      [10, 18],
    ]);
    expect(wordMarks('high ferritin', 'Ferr ferritin a')).toEqual([[5, 13]]);
    expect(wordMarks('anything', '')).toEqual([]);
    // A letter that changes length when lower-cased moves no later mark.
    expect(wordMarks('İ ferritin', 'ferritin')).toEqual([[2, 10]]);
    expect(wordMarks('a (b) c', '(b)')).toEqual([[2, 5]]);
  });
});
