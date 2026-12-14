import type { Block, Card, Question } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { type CardMaterial, cardView, faceOf, shownFaces, originOfAnswer, PRIORITY, type ShownCard, topicCards } from './cards';

const t = (text: string) => [{ text }];
const blocks = [
  { type: 'heading', id: 'h-1', level: 1, text: 'What counts as FUO' },
  { type: 'pearl', id: 'b-pearl', content: t('Three weeks.') },
  { type: 'mnemonic', id: 'b-mnem', mnemonic: 'AEIOU', expansion: t('Acidosis, electrolytes…') },
  { type: 'trap', id: 'b-trap', title: 'Widal', content: t('A single titre misleads.') },
  { type: 'trap', id: 'b-trap2', content: t('Untitled trap.') },
  { type: 'pearl', id: 'b-written', content: t('Covered by a written card.') },
  { type: 'text', id: 'b-text', content: t('Prose.') },
] as Block[];
const question = {
  id: 'q-1',
  stem: t('How long?'),
  options: [{ key: 'A', text: t('1 week') }, { key: 'B', text: t('3 weeks') }],
  correct: 'B',
  explanation: { whyYourPickFeltRight: { A: t('short') }, whyRight: t('Classic definition.'), memoryCues: [t('3')], allOptions: { A: t('a'), B: t('b') }, references: [] },
  difficulty: 'easy',
  tags: [],
  teaches: ['b-pearl'],
} as Question;
const written = { id: 'c-1', front: t('Front'), back: t('Back'), sourceBlockId: 'b-written', kind: 'manual' } as Card;
const m: CardMaterial = { version: 2, title: 'FUO', blocks, questions: [question], cards: [written] };

describe('cards: what makes a card', () => {
  it('a confident miss ranks first, then a guessed miss, then a right guess; a sure right answer makes none', () => {
    expect(originOfAnswer(false, 'sure')).toBe('sureWrong');
    expect(originOfAnswer(false, 'guess')).toBe('missed');
    expect(originOfAnswer(true, 'guess')).toBe('guessed');
    expect(originOfAnswer(true, 'sure')).toBeNull();
    // A spoken answer (R1-25 P5) is not asked: a plain miss when wrong, nothing when right.
    expect(originOfAnswer(false, 'unasked')).toBe('missed');
    expect(originOfAnswer(true, 'unasked')).toBeNull();
    expect([PRIORITY.sureWrong, PRIORITY.missed, PRIORITY.guessed, PRIORITY.note]).toEqual([0, 1, 2, 3]);
  });

  it('a finished topic makes its written cards, then each pearl, mnemonic and trap no written card covers', () => {
    const made = topicCards(m).map((c) => `${c.source.kind}:${c.source.id}`);
    expect(made).toEqual(['card:c-1', 'block:b-pearl', 'block:b-mnem', 'block:b-trap', 'block:b-trap2']);
  });
});

describe('cards: faces per block type', () => {
  it('pearl: "Pearl · <section>" → the pearl', () => {
    expect(faceOf(m, { kind: 'block', id: 'b-pearl' })).toEqual({ front: [{ text: 'Pearl · ' }, { text: 'What counts as FUO', bold: true }], back: t('Three weeks.'), blockType: 'pearl', youPicked: null });
  });
  it('mnemonic: the letters and "what does it stand for?" → the expansion', () => {
    expect(faceOf(m, { kind: 'block', id: 'b-mnem' })?.front).toEqual([{ text: 'AEIOU', bold: true }, { text: ' · what does it stand for?' }]);
  });
  it('trap: its title, else the section', () => {
    expect(faceOf(m, { kind: 'block', id: 'b-trap' })?.front[1]).toEqual({ text: 'Widal', bold: true });
    expect(faceOf(m, { kind: 'block', id: 'b-trap2' })?.front[1]).toEqual({ text: 'What counts as FUO', bold: true });
  });
  it('a written card keeps its own faces and names its block type', () => {
    expect(faceOf(m, { kind: 'card', id: 'c-1' })).toEqual({ front: t('Front'), back: t('Back'), blockType: 'pearl', youPicked: null });
  });
  it('a quick check: the stem → the right option and why, with what the doctor picked', () => {
    expect(faceOf(m, { kind: 'question', id: 'q-1' }, 'A', true)).toEqual({
      front: t('How long?'),
      back: [{ text: 'B. ', bold: true }, { text: '3 weeks' }, { text: ' · ' }, { text: 'Classic definition.' }],
      blockType: null,
      youPicked: { option: 'A', text: t('1 week'), sure: true },
    });
  });
  it('a source no longer in the note, or a block that is not card-worthy, has no face', () => {
    expect(faceOf(m, { kind: 'block', id: 'b-text' })).toBeNull();
    expect(faceOf(m, { kind: 'block', id: 'b-gone' })).toBeNull();
    expect(faceOf(m, { kind: 'question', id: 'q-gone' })).toBeNull();
    expect(faceOf(m, { kind: 'card', id: 'c-gone' })).toBeNull();
  });
});

describe('cards: a question card pins its answer key (review M3)', () => {
  const pinned: ShownCard = {
    sourceKind: 'question', sourceId: 'q-1', front: t('Old stem'), back: t('Old back'), picked: 'A', sure: true,
    correctOption: 'B', optionKeys: ['A', 'B'], pickedText: t('1 week (as made)'),
  };
  const withKey = (correct: 'A' | 'B', keys = ['A', 'B']): CardMaterial => ({
    ...m,
    questions: [{ ...question, correct, options: keys.map((k) => ({ key: k, text: t(`opt ${k}`) })) } as Question],
  });
  it('the live question while its right option and option keys match the pinned ones', () => {
    const v = cardView(m, pinned);
    expect(v).toEqual({ kind: 'show', face: expect.objectContaining({ front: t('How long?'), youPicked: { option: 'A', text: t('1 week'), sure: true } }) });
  });
  it('the key now equals the doctor’s pick: the card is retired', () => {
    expect(cardView(withKey('A'), pinned)).toEqual({ kind: 'retire' });
  });
  it('any other change of the key or the options: the pinned faces, with the pick’s pinned text', () => {
    const face = { front: t('Old stem'), back: t('Old back'), blockType: null, youPicked: { option: 'A', text: t('1 week (as made)'), sure: true } };
    expect(cardView(withKey('B', ['A', 'B', 'C']), pinned)).toEqual({ kind: 'show', face });
    expect(cardView({ ...m, questions: [] }, pinned)).toEqual({ kind: 'show', face });
  });
  it('a right guess is not retired by a key that still agrees with it', () => {
    expect(cardView(m, { ...pinned, picked: 'B', correctOption: 'B' }).kind).toBe('show');
  });
  it('a note’s card whose block has left her note keeps its kind with its stored faces; one made before the kind was kept has none', () => {
    const made: ShownCard = { sourceKind: 'block', sourceId: 'b-gone', front: [{ text: 'Where people go wrong · Old' }], back: [{ text: 'Stored.' }], picked: null, sure: null, correctOption: null, optionKeys: null, pickedText: null };
    expect(cardView(m, { ...made, blockType: 'trap' })).toEqual({ kind: 'show', face: { front: made.front, back: made.back, blockType: 'trap', youPicked: null } });
    expect(cardView(m, made)).toMatchObject({ kind: 'show', face: { blockType: null } });
    expect(shownFaces(m, { ...made, blockType: 'trap' })).toBe('pinned');
  });
  it('which faces a report says the doctor saw: live while the live note shows, else pinned (review of revision 2, M3)', () => {
    expect(shownFaces(m, pinned)).toBe('live');
    expect(shownFaces(withKey('B', ['A', 'B', 'C']), pinned)).toBe('pinned');
    expect(shownFaces({ ...m, questions: [] }, pinned)).toBe('pinned');
    expect(shownFaces(null, pinned)).toBe('pinned');
  });
});

describe('cards: a concept card (R1-20b)', () => {
  const home: CardMaterial = { ...m, concepts: [{ slug: 'cx', name: 'Fever of unknown origin', definition: [{ text: 'Fever over ' }, { text: '3 weeks', bold: true }], block: 'b-pearl' }] };
  const saved: ShownCard = { sourceKind: 'concept', sourceId: 'cx', front: t('Old name'), back: t('Old words'), picked: null, sure: null, correctOption: null, optionKeys: null, pickedText: null, blockType: null };
  it('shows its name and definition from the home note while it declares the concept', () => {
    expect(faceOf(home, { kind: 'concept', id: 'cx' })).toEqual({ front: t('Fever of unknown origin'), back: home.concepts![0]!.definition, blockType: null, youPicked: null });
    expect(cardView(home, saved)).toEqual({ kind: 'show', face: faceOf(home, { kind: 'concept', id: 'cx' }) });
    expect(shownFaces(home, saved)).toBe('live');
  });
  it('a note that no longer declares it (or material from before concepts) shows the faces saved with it', () => {
    expect(faceOf(m, { kind: 'concept', id: 'cx' })).toBeNull();
    expect(cardView(m, saved)).toEqual({ kind: 'show', face: { front: t('Old name'), back: t('Old words'), blockType: null, youPicked: null } });
    expect(shownFaces({ ...home, concepts: [] }, saved)).toBe('pinned');
  });
});
