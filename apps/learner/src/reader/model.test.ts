import type { Question, TopicRead } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { tabBody, tabsFor } from './explanationTabs';
import { barWords, blockFor, lineOf, minutesHere, minutesLeft, missedAt, newAttemptId, nextMissed, openBlocks, pageLabel, placeShown, reachedShown, sectionMisses, sectionsOf, visibleBlocks } from './model';
import { optionState } from './options';
import { readerFailureCopy } from './failure';

const topic = {
  topic: { slug: 't', title: 'T', highYield: true, segments: [{ segment: 'resident', minutes: 12 }, { segment: 'pg', minutes: 8 }] },
  blocks: [
    { type: 'heading', id: 'h1', level: 1, text: 'One', minutes: 4 },
    { type: 'text', id: 'b1', content: [{ text: 'all' }] },
    { type: 'mnemonic', id: 'b2', mnemonic: 'M', expansion: [{ text: 'pg only' }], segments: ['pg'] },
    { type: 'heading', id: 'h2', level: 1, text: '2 · Two', minutes: 3 },
  ],
} as unknown as TopicRead;

const q = {
  id: 'q', stem: [{ text: 'S' }], correct: 'B', difficulty: 'easy', tags: [], teaches: ['b1'],
  options: [{ key: 'A', text: [{ text: 'a' }] }, { key: 'B', text: [{ text: 'b' }] }],
  explanation: { whyYourPickFeltRight: { A: [{ text: 'felt' }] }, whyRight: [{ text: 'why' }], memoryCues: [[{ text: 'cue' }]], allOptions: {}, references: [] },
} as unknown as Question;

describe('the reader model', () => {
  it('reads at the doctor’s depth; a doctor the topic has no lens for reads every block', () => {
    expect(visibleBlocks(topic, 'resident').map((b) => b.id)).toEqual(['h1', 'b1', 'h2']);
    expect(visibleBlocks(topic, 'pg').map((b) => b.id)).toEqual(['h1', 'b1', 'b2', 'h2']);
    expect(visibleBlocks(topic, 'mbbs')).toHaveLength(4);
    expect(visibleBlocks(topic, null)).toHaveLength(4);
  });
  it('sections are the level-1 headings; minutes left is the topic estimate times the share still ahead', () => {
    const s = sectionsOf(topic.blocks);
    expect(s.map((x) => x.title)).toEqual(['One', 'Two']);
    // At the top it is the topic's own estimate (what Today said), never the sections' sum (7).
    expect(minutesLeft(s, 0, 4, 12)).toBe(12);
    // Half through section One (4 of 7 weighted minutes): 2 + 3 of 7 still ahead.
    expect(minutesLeft(s, 1, 4, 12)).toBe(9);
    expect(minutesLeft(s, 3, 4, 12)).toBe(1);
    expect(minutesLeft([], 2, 5, 12)).toBe(6);
    // Only ever down as the doctor reads on.
    const seq = [0, 1, 2, 3].map((i) => minutesLeft(s, i, 4, 12));
    expect([...seq].sort((a, b) => b - a)).toEqual(seq);
  });
  it('page refs read "H21 p.134" and "H21 p.134–135"', () => {
    expect(pageLabel('H21', { from: 134 })).toBe('H21 p.134');
    expect(pageLabel('H21', { from: 134, to: 135 })).toBe('H21 p.134–135');
    expect(pageLabel('H21', undefined)).toBeNull();
  });
  it('options show only the pick until the server answers, then its verdict', () => {
    expect(optionState('A', undefined, 'A', 'B')).toBe('picked');
    expect(optionState('A', { attemptId: 'x', chosen: 'A', confidence: 'sure', status: 'sending' }, null, 'B')).toBe('picked');
    const wrong = { attemptId: 'x', chosen: 'A', confidence: 'sure', status: 'done', correct: false, correctOption: 'B' } as const;
    expect([optionState('A', wrong, null, 'B'), optionState('B', wrong, null, 'B')]).toEqual(['wrongPick', 'answer']);
  });
  it('the explanation leads with why the pick felt right, only after a wrong pick', () => {
    expect(tabsFor(q, false).map((t) => t.label)).toEqual(['Your pick', 'Why B', 'Clue', 'Options']);
    expect(tabsFor(q, true).map((t) => t.id)).toEqual(['right', 'cue', 'options']);
    expect(tabBody(q, 'pick', 'A')).toEqual([[{ text: 'felt' }]]);
  });
  it('counts the checks the doctor missed in each section, for the list’s amber line', () => {
    const blocks = visibleBlocks(topic, 'pg');
    const ids = blocks.map((b) => b.id);
    const sections = sectionsOf(blocks);
    expect(sectionMisses(sections, ids, [])).toEqual([0, 0]);
    expect(sectionMisses(sections, ids, ['b1', 'b2'])).toEqual([2, 0]);
    expect(sectionMisses(sections, ids, ['h2'])).toEqual([0, 1]);
  });
  it('answer ids are uuids', () => {
    expect(newAttemptId()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });
});

describe('reader states', () => {
  it('says why a note did not open, and offers the way on', () => {
    expect(readerFailureCopy({ kind: 'offline' })).toMatchObject({ title: "You’re offline", body: "Check your connection. Nothing you’ve done is lost.", retry: true });
    expect(readerFailureCopy({ kind: 'notFound' })).toMatchObject({ title: "This topic isn’t available", retry: false });
    expect(readerFailureCopy({ kind: 'other', cause: 'server', ref: 'abcd1234' })).toEqual({ title: "Couldn’t open this topic", body: 'Something went wrong on our side. Try again. (Ref abcd1234)', retry: true });
    // SkillRx not answering while the device has a network is not "offline" (review round 2).
    expect(readerFailureCopy({ kind: 'other', cause: 'unreachable', ref: null })).toEqual({ title: "Can’t reach SkillRx right now", body: "Nothing you’ve done is lost.", retry: true });
  });
});

describe('opening a note at a recall card (R1-07 "Open in note")', () => {
  const t = {
    ...topic,
    blocks: [...topic.blocks, { type: 'question', id: 'bq', questionId: 'q' }, { type: 'case', id: 'bc', presentation: [{ text: 'p' }], steps: [{ id: 's1', prompt: [{ text: 'x' }], questionId: 'q2', reveal: [{ text: 'r' }] }] }],
    questions: [q, { ...q, id: 'q2', teaches: ['gone'] }],
    cards: [{ id: 'c1', front: [{ text: 'f' }], back: [{ text: 'b' }], sourceBlockId: 'b2', kind: 'auto' }],
  } as unknown as TopicRead;
  const shown = ['h1', 'b1', 'b2', 'h2', 'bq', 'bc'];
  it('a block card at its block; a written card at its source block; a question where it is taught, else where it is asked', () => {
    expect(blockFor(t, 'b1', shown)).toBe('b1');
    expect(blockFor(t, 'c1', shown)).toBe('b2');
    expect(blockFor(t, 'q', shown)).toBe('b1');
    expect(blockFor(t, 'q2', shown)).toBe('bc');
  });
  it('a concept card where its concept is taught in this note', () => {
    const slug = (t as { topic: { slug: string } }).topic.slug;
    const c = { ...t, concepts: [{ slug: 'gca', home: { topic: slug, block: 'h2' } }, { slug: 'far', home: { topic: 'other', block: 'b1' } }] } as unknown as TopicRead;
    expect(blockFor(c, 'concept:gca', shown)).toBe('h2');
    expect(blockFor(c, 'concept:far', shown)).toBeNull();
    // A slug equal to a written card's id still opens where the concept is taught.
    const same = { ...c, concepts: [{ slug: 'c1', home: { topic: slug, block: 'h2' } }] } as unknown as TopicRead;
    expect(blockFor(same, 'concept:c1', shown)).toBe('h2');
    expect(blockFor(same, 'c1', shown)).toBe('b2');
  });
  it('nothing shown at the doctor’s depth, or an unknown source: null (the saved place)', () => {
    expect(blockFor(t, 'c1', ['h1', 'b1'])).toBeNull();
    expect(blockFor(t, 'nope', shown)).toBeNull();
  });
});

describe('where the note opens, on a block she sees (R1-266)', () => {
  const all = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id }));
  const seen = ['a', 'c', 'd'];
  it('a place her depth hides opens at the next block she sees, or the last', () => {
    expect(placeShown(all, seen, 'c')).toBe('c');
    expect(placeShown(all, seen, 'b')).toBe('c');
    expect(placeShown(all, seen, 'e')).toBe('d');
    expect(placeShown(all, seen, null)).toBeNull();
    expect(placeShown(all, seen, 'gone')).toBeNull();
  });
  it('the furthest she reached is never past where she was', () => {
    expect(reachedShown(all, seen, 'b')).toBe('a');
    expect(reachedShown(all, seen, 'e')).toBe('d');
    expect(reachedShown(all, ['c'], 'b')).toBeNull();
    expect(reachedShown(all, seen, 'gone')).toBe('gone');
  });
});

describe('the reader’s bar and its line (R1-266)', () => {
  const s = [
    { blockId: 'h1', title: 'What it is', minutes: 3, start: 0 },
    { blockId: 'h2', title: 'How it forms', minutes: 4, start: 5 },
    { blockId: 'h3', title: 'The picture', minutes: 3, start: 10 },
  ];
  const words = (at: number, reading = true) => {
    const line = lineOf(s, at, 15, 10);
    return barWords({ title: 'Endocarditis', sections: s, line, at, reading, left: minutesLeft(s, at, 15, 10), total: 10 });
  };
  it('names the note as it opens, and the section once she reads', () => {
    expect(words(0, false)).toEqual({ title: 'Endocarditis', sub: '10 min' });
    expect(words(7, false)).toEqual({ title: 'Endocarditis', sub: '5 min left' });
    expect(words(7)).toEqual({ title: 'How it forms', sub: '2 min here, 5 in the note' });
    // Back at the top, it is the note again.
    expect(words(0)).toEqual({ title: 'Endocarditis', sub: '10 min' });
  });
  it('adds up: here, and the sections after it, are what the note has left', () => {
    for (let at = 0; at < 15; at++) {
      const line = lineOf(s, at, 15, 10);
      const i = at < 5 ? 0 : at < 10 ? 1 : 2;
      const left = minutesLeft(s, at, 15, 10);
      const after = line.slice(i + 1).reduce((n, x) => n + x.minutes, 0);
      const here = minutesHere(line, i, left);
      expect(here + after).toBe(Math.max(left, after));
      // Under a minute here: only the note's number, never "0 min here".
      expect(words(at).sub).not.toMatch(/^0 /);
    }
    expect(words(9)).toEqual({ title: 'How it forms', sub: '3 min left' });
  });
  it('says one number in the last section', () => {
    expect(words(12)).toEqual({ title: 'The picture', sub: '2 min left' });
  });
  it('is one piece in a note with no sections', () => {
    expect(lineOf([], 5, 11, 8)).toEqual([{ minutes: 8, read: 0.5 }]);
  });
  it('counts a missed check once, where it is asked, however many blocks teach it', () => {
    const asks = [
      { id: 'a', type: 'question', questionId: 'q1' },
      { id: 'b', type: 'case', steps: [{ questionId: 'q2' }, { questionId: 'q3' }] },
    ] as never;
    const said = (questionId: string, correct: boolean) => ({ questionId, status: 'done', correct });
    expect(missedAt(asks, [said('q3', false), said('q2', false), said('q1', false)])).toEqual(['a', 'b', 'b']);
    expect(missedAt(asks, [said('q1', true), said('hidden', false), { questionId: 'q2', status: 'sending' }])).toEqual([]);
  });
  it('goes to the next check she missed, then round again', () => {
    const ids = ['a', 'b', 'c', 'd'];
    expect([0, 1, 3].map((at) => nextMissed(ids, ['b', 'd'], at))).toEqual(['b', 'd', 'b']);
    expect(nextMissed(ids, [], 0)).toBeNull();
  });
});

describe('the note cut at the daily limit', () => {
  const bs = ['heading', 'text', 'heading', 'heading', 'text'].map((type, i) => ({ id: `b${i}`, type }));
  const drawn = (upTo: number | null, current: string | null = 'b1') => openBlocks(bs, upTo, current).map((b) => b.id);
  it('never ends on a bare heading, unless she is on it', () => {
    expect(drawn(3)).toEqual(['b0', 'b1']);
    expect(drawn(1)).toEqual(['b0', 'b1']);
    expect(drawn(2, 'b2')).toEqual(['b0', 'b1', 'b2']);
    expect(drawn(0, null)).toEqual(['b0']);
  });
  it('is the whole note with no limit, and nothing where nothing is open', () => {
    expect(drawn(null)).toHaveLength(5);
    expect(drawn(-1)).toEqual([]);
  });
});
