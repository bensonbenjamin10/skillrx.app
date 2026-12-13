import type { RxAsk } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { clock, composerOf, headerLine, parentOf, partInWords, pending, SAYS, settled, spokenLine, stopped, ticked, viewOf, withTurn, type Conversation, type Turn } from './conversation';

const topic = { slug: 'fever-of-unknown-origin', title: 'Fever of unknown origin' };
const ask = (over: Partial<RxAsk> = {}): RxAsk => ({
  askId: '0b0f0a52-6f0e-4f3e-9d8c-1c1b0a000001',
  state: 'answer',
  question: 'How do I tell them apart?',
  topic,
  version: 3,
  reading: [],
  answer: { lead: 'The rash is the tell.', parts: [], marks: [], sources: [], askNext: [] },
  notInNote: null,
  check: null,
  noteChanged: false,
  left: 29,
  reported: false,
  ...over,
});
const turn = (over: Partial<Turn> = {}): Turn => ({ askId: 'a1', question: 'How do I tell them apart?', ask: ask(), failure: null, startedAt: 0, ...over });
const convo = (turns: Turn[], draft = ''): Conversation => ({ picked: { anchor: { block: 'b1' }, quote: 'Ferritin' }, openers: [], check: null, turns, checks: [], draft, spent: false });

describe('what a turn shows', () => {
  it('reads until the server answers', () => {
    expect(viewOf(turn({ ask: null }), 3)).toBe('reading');
    expect(viewOf(turn({ ask: ask({ state: 'reading', answer: null }) }), 3)).toBe('reading');
    expect(pending(turn({ ask: null }))).toBe(true);
    expect(pending(turn())).toBe(false);
    expect(pending(undefined)).toBe(false);
  });
  it('an answer, or what the note does not give', () => {
    expect(viewOf(turn(), 3)).toBe('answer');
    expect(viewOf(turn({ ask: ask({ state: 'notInNote', answer: null, notInNote: { missing: 'No dose.', says: null, sources: [] } }) }), 3)).toBe('notInNote');
  });
  it('the note changed: the server says so, the version on screen is older, or the note was withdrawn', () => {
    expect(viewOf(turn({ ask: ask({ noteChanged: true }) }), 3)).toBe('changed');
    expect(viewOf(turn(), 2)).toBe('changed');
    expect(viewOf(turn({ ask: ask({ state: 'unavailable', answer: null, noteChanged: true }) }), 3)).toBe('changed');
  });
  it('busy, the day used, the line gone', () => {
    expect(viewOf(turn({ ask: ask({ state: 'unavailable', answer: null }) }), 3)).toBe('busy');
    expect(viewOf(turn({ ask: null, failure: 'limit' }), 3)).toBe('limit');
    expect(viewOf(turn({ ask: null, failure: 'gone' }), 3)).toBe('gone');
  });
});

describe('the conversation', () => {
  it('a follow-up follows the last answered turn, passing over one that failed', () => {
    expect(parentOf([])).toBeUndefined();
    expect(parentOf([turn({ askId: 'a1' }), turn({ askId: 'a2', ask: null, failure: 'busy' })])).toBe('a1');
    expect(parentOf([turn({ askId: 'a1' }), turn({ askId: 'a2' })])).toBe('a2');
  });
  it('Try again replaces the failed turn; a new question is added and empties the composer', () => {
    const failed = convo([turn({ askId: 'a1' }), turn({ askId: 'a2', ask: null, failure: 'busy' })], 'x');
    expect(withTurn(failed, turn({ askId: 'a3', ask: null })).turns.map((t) => t.askId)).toEqual(['a1', 'a3']);
    const next = withTurn(convo([turn({ askId: 'a1' })], ' typed '), turn({ askId: 'a2', question: 'typed', ask: null }));
    expect(next.turns).toHaveLength(2);
    expect(next.draft).toBe('');
  });
  it('Try again also replaces a turn the server called unavailable, but not one whose note changed (review M1)', () => {
    const busy = convo([turn({ askId: 'a1' }), turn({ askId: 'a2', ask: ask({ state: 'unavailable', answer: null }) })]);
    expect(withTurn(busy, turn({ askId: 'a3', ask: null })).turns.map((t) => t.askId)).toEqual(['a1', 'a3']);
    const changed = convo([turn({ askId: 'a1', ask: ask({ state: 'unavailable', answer: null, noteChanged: true }) })]);
    expect(withTurn(changed, turn({ askId: 'a2', ask: null })).turns).toHaveLength(2);
  });
  it('a tapped suggestion does not eat a half-typed question, and Stop does not overwrite one', () => {
    const typed = convo([turn({ askId: 'a1' })], 'What about the');
    const next = withTurn(typed, turn({ askId: 'a2', question: 'When is it MAS?', ask: null }));
    expect(next.draft).toBe('What about the');
    expect(stopped(next, 'a2').draft).toBe('What about the');
    expect(stopped(withTurn(convo([]), turn({ askId: 'a2', question: 'When is it MAS?', ask: null })), 'a2').draft).toBe('When is it MAS?');
  });
  it('the day already used when the conversation opens: the composer is off', () => {
    expect(composerOf({ ...convo([]), spent: true }, 3, true).disabled).toBe(true);
    expect(spokenLine({ ...convo([]), spent: true }, 3, 0)).toBe(SAYS.limit);
  });
  it('a screen reader is told what Rx reads, then how the turn ended', () => {
    expect(spokenLine(convo([]), 3, 0)).toBe('');
    const reading = ask({ state: 'reading', answer: null, reading: [{ topic, section: 'The four causes', what: 'table' }] });
    expect(spokenLine(convo([turn({ ask: reading })]), 3, 0)).toBe('Reading: The four causes');
    expect(spokenLine(convo([turn()]), 3, 0)).toBe('The rash is the tell.');
    expect(spokenLine(convo([turn()]), 2, 0)).toBe(SAYS.changed);
    expect(spokenLine(convo([turn({ ask: ask({ state: 'unavailable', answer: null }) })]), 3, 0)).toBe(SAYS.busy);
    expect(spokenLine(convo([turn({ ask: null, failure: 'gone' })]), 3, 0)).toBe(SAYS.gone);
    expect(spokenLine(convo([turn({ ask: ask({ state: 'notInNote', answer: null, notInNote: { missing: 'No dose.', says: null, sources: [] } }) })]), 3, 0)).toBe('No dose.');
  });
  it('Stop takes the turn away and gives the question back', () => {
    const c = stopped(convo([turn({ askId: 'a1' }), turn({ askId: 'a2', question: 'And MAS?', ask: null })]), 'a2');
    expect(c.turns.map((t) => t.askId)).toEqual(['a1']);
    expect(c.draft).toBe('And MAS?');
  });
  it('settles a turn by its id', () => {
    expect(settled(convo([turn({ askId: 'a1', ask: null })]), 'a1', { failure: 'busy' }).turns[0]!.failure).toBe('busy');
  });
});

describe('the composer', () => {
  it('asks about the line first, then a follow-up', () => {
    expect(composerOf(convo([]), 3, true)).toEqual({ value: '', disabled: false, placeholder: 'Ask about this…' });
    expect(composerOf(convo([turn()], 'And'), 3, true)).toEqual({ value: 'And', disabled: false, placeholder: 'Ask a follow-up…' });
  });
  it('keeps what was typed, switched off, while Rx cannot be asked', () => {
    expect(composerOf(convo([turn({ ask: null, failure: 'busy' })]), 3, true)).toMatchObject({ value: 'How do I tell them apart?', disabled: true });
    expect(composerOf(convo([turn({ ask: null, failure: 'limit' })]), 3, true)).toMatchObject({ value: 'How do I tell them apart?', disabled: true });
    expect(composerOf(convo([], 'half a quest'), 3, false)).toMatchObject({ value: 'half a quest', disabled: true });
    expect(composerOf(convo([turn()]), 2, true).disabled).toBe(true);
    expect(composerOf(convo([turn({ ask: null })]), 3, true).disabled).toBe(true);
  });
});

describe('what Rx is doing, in words', () => {
  const reading = [
    { topic, section: 'The four causes', what: 'pearl' },
    { topic, section: 'The four causes', what: 'table of causes' },
    { topic, section: 'Trap', what: 'a diagnosis of exclusion' },
  ];
  it('ticks a section every 0.9 s and leaves the last for the answer', () => {
    expect(ticked(3, 0)).toBe(0);
    expect(ticked(3, 950)).toBe(1);
    expect(ticked(3, 60_000)).toBe(2);
    expect(ticked(0, 5000)).toBe(0);
  });
  it('the header names the section being read', () => {
    const c = convo([turn({ ask: ask({ state: 'reading', answer: null, reading }), startedAt: 1000 })]);
    expect(headerLine(c, 1000)).toBe('Reading: The four causes');
    expect(headerLine(c, 1000 + 2000)).toBe('Reading: Trap');
    expect(headerLine(convo([turn({ ask: null })]), 5)).toBe('Reading your note…');
    expect(headerLine(convo([turn()]), 5)).toBe('Answers only from your notes');
  });
  it('a picture label and a video range in words', () => {
    expect(clock(72)).toBe('1:12');
    expect(partInWords({ type: 'label', block: 'b', label: 'l2', text: 'The horizontal fissure bounds the lobe.' })).toBe('The horizontal fissure bounds the lobe.');
    expect(partInWords({ type: 'clip', block: 'v', title: 'Vegetation on echo', chapter: { id: 'c2', number: 2, title: 'The leaflet' }, from: 42, to: 90, durationSec: 372 })).toBe(
      'Vegetation on echo · Chapter 2 · 0:42 to 1:30',
    );
  });
});
