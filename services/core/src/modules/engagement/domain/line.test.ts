import { describe, expect, it } from 'vitest';
import { checkTemplate, fill, LINE_MAX, lineOf, pick, shapeOf, shapeKey, type LineFacts } from './line';

const facts: LineFacts = { name: 'Dr Asha', topic: { title: 'Diabetic ketoacidosis', minutes: 14 }, cards: 6, streak: 9 };
const shape = shapeOf('reminder', facts);

describe('Rx line templates (R1-214, ADR-0030)', () => {
  it('a shape is the facts she has, never their values', () => {
    expect(shape).toEqual({ kind: 'reminder', name: true, topic: true, cards: true, streak: true });
    expect(shapeKey(shapeOf('comeback', { name: null, topic: null, cards: 2, streak: 1 }))).toBe('comeback:0010');
  });

  it('fills every slot with a whole phrase from her facts', () => {
    expect(fill('{name}, your {streak} goes on with {topic} ({time}) and {cards}.', facts)).toBe('Dr Asha, your 9-day streak goes on with Diabetic ketoacidosis (14 min) and 6 cards.');
    expect(fill('{cards}', { ...facts, cards: 1 })).toBe('1 card');
  });

  it('keeps a template that names her day with her own slots only', () => {
    expect(checkTemplate('{name}, {topic} is ready for you, {time}, with {cards} to recall.', shape)).toBe(true);
    expect(checkTemplate('{topic} awaits, {time}. Then {cards} waiting, and your {streak} grows.', shape)).toBe(true);
    expect(checkTemplate('Hello {name}. Today’s note: {topic}, about {time}, then {cards} to recall.', shape)).toBe(true);
  });

  it('refuses a template that leaves out what she has to do, or uses a slot she lacks, or one twice', () => {
    expect(checkTemplate('{name}, time to read.', shape)).toBe(false);
    expect(checkTemplate('{topic} ({time}) and {cards}.', shapeOf('reminder', { ...facts, cards: 0 }))).toBe(false);
    expect(checkTemplate('{topic} ({time}), {cards}, {streak}.', shapeOf('reminder', { ...facts, streak: 1 }))).toBe(false);
    expect(checkTemplate('{topic} ({time}), {cards}, {topic}.', shape)).toBe(false);
    expect(checkTemplate('{topic} ({time}), {cards}, {score}.', shape)).toBe(false);
  });

  it('refuses numbers, guilt, pressure, plan claims and anything loud: only listed words pass (review H1)', () => {
    for (const t of [
      'Your {streak} ends at midnight: {topic} ({time}), {cards}.',
      'Dont let your {streak} end: {topic} ({time}), {cards}.',
      'Your exams are close: {topic} ({time}), {cards}.',
      'Seventh day: {topic} ({time}), {cards}.',
      'Everyone else has started {topic} ({time}), {cards}.',
      'You forgot {topic} ({time}) and {cards}.',
      'Patients are counting on you: {topic} ({time}), {cards}.',
      'A fresh start, everything is reset: {topic} ({time}), {cards}.',
      'Welcome back, {topic} ({time}), {cards}.',
      '{topic} ({time}) and {cards}, just 2 minutes.',
      'Don’t lose your streak: {topic} ({time}), {cards}.',
      'You are behind. {topic} ({time}), {cards}.',
      'Your plan says {topic} ({time}), {cards}.',
      '{topic} ({time}) and {cards}!',
      '{topic} ({time}) and {cards}?',
      '{topic} ({time}) and {cards} 📚',
      'See {topic} ({time}) and {cards} at skillrx.app/today',
      'Your exam is near: {topic} ({time}), {cards}.',
      ' {topic} ({time}) and {cards}.',
      `${'A'.repeat(100)} {topic} ({time}) and {cards}.`,
    ])
      expect(checkTemplate(t, shape), t).toBe(false);
  });

  it('refuses a slot the words would repeat or break (review M1)', () => {
    for (const t of ['Dr {name}, {topic} ({time}), {cards}.', '{topic} ({time} minutes), {cards} cards.', '{topic} at {time}, {cards}.', '{topic} ({time}), and {cards} awaits.', '{topic} ({time}), {cards} is waiting.', '{topic} ({time}), {cards}, your {streak} days.'])
      expect(checkTemplate(t, shape), t).toBe(false);
  });

  it('a filled line too long to show is not sent', () => {
    expect(lineOf('{topic}', { ...facts, cards: 0, topic: { title: 'x'.repeat(LINE_MAX + 1), minutes: 3 } })).toBeNull();
    expect(lineOf('{name},  {topic} ({time}).', facts)).toBe('Dr Asha, Diabetic ketoacidosis (14 min).');
  });

  it('picks the same template all day for her, and spreads doctors over them', () => {
    const ts = ['a', 'b', 'c', 'd'];
    expect(pick(ts, 'doc-1|2026-12-18')).toBe(pick(ts, 'doc-1|2026-12-18'));
    expect(new Set(Array.from({ length: 40 }, (_, n) => pick(ts, `doc-${n}|2026-12-18`))).size).toBeGreaterThan(1);
    expect(pick([], 'x')).toBeUndefined();
  });
});
