import type { RecallCard, RecallToday } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { applyKept, splitBack, cardName, chipOf, current, forgotNext, inDays, isDone, progress, rate, ratingHint, reveal, sessionIsToday, settle, startRun, summary } from './model';

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const card = (n: number, extra: Partial<RecallCard> = {}): RecallCard => ({
  id: id(n),
  topicSlug: 'infective-endocarditis',
  topicTitle: 'Infective endocarditis',
  origin: 'note',
  source: { kind: 'block', id: `b-${n}` },
  blockType: 'pearl',
  front: [{ text: `Pearl · Duke criteria ${n}` }],
  back: [{ text: 'Two major criteria.' }],
  youPicked: null,
  gotItInDays: 3,
  ...extra,
});
const today = (cards: RecallCard[], rated: RecallToday['rated'] = []): RecallToday => ({ sessionId: id(99), date: '2026-12-11', cards, total: rated.length + cards.length, answered: rated.length, rated, minutes: 2 });
const rated = (cards: RecallCard[], ...ratings: Array<'forgot' | 'hard' | 'gotIt'>) =>
  ratings.reduce((r, x, i) => rate(reveal(r), x, id(100 + i)), startRun(today(cards)));

describe('recall run', () => {
  it('one card at a time: the answer first, then a rating moves on; "3 of 6" and the bar follow', () => {
    let r = startRun(today([card(1), card(2), card(3)]));
    expect(progress(r)).toEqual({ at: 1, of: 3, fraction: 0 });
    expect(rate(r, 'gotIt', id(50))).toBe(r); // no rating before the answer is shown
    r = rate(reveal(r), 'gotIt', id(50));
    expect(current(r)?.id).toBe(id(2));
    expect(r.revealed).toBe(false);
    expect(progress(r)).toEqual({ at: 2, of: 3, fraction: 1 / 3 });
  });

  it('forgot puts the card back at the end, at most twice a session, as the server does', () => {
    let r = rated([card(1), card(2)], 'forgot');
    expect(r.queue.map((c) => c.id)).toEqual([id(2), id(1)]);
    expect(r.queue[1]!.gotItInDays).toBe(3); // back on the first rung
    r = rate(reveal(r), 'gotIt', id(60)); // card 2
    r = rate(reveal(r), 'forgot', id(61)); // card 1, second forgot
    r = rate(reveal(r), 'forgot', id(62)); // card 1, third forgot: not back
    expect(isDone(r)).toBe(true);
    expect(progress(r).of).toBe(4);
  });

  it('forgot after the card came back twice, or in a session whose day has turned, puts nothing back; the hint says so', () => {
    let r = rated([card(1)], 'forgot', 'forgot');
    expect(forgotNext(reveal(r), true)).toBe('tomorrow');
    expect(ratingHint('forgot', card(1), forgotNext(r, true))).toBe('tomorrow');
    r = rate(reveal(r), 'forgot', id(63));
    expect(isDone(r)).toBe(true);
    // Reopened mid-session: the server had put card 1 back twice before this screen.
    const reopened = startRun(today([card(1)], [{ answerId: id(80), cardId: id(1), rating: 'forgot' }, { answerId: id(81), cardId: id(1), rating: 'forgot' }]));
    expect(forgotNext(reopened, true)).toBe('tomorrow');
    expect(isDone(rate(reveal(reopened), 'forgot', id(82)))).toBe(true);
    // A late session (opened before 6 am, rated after): recorded, asked again at the next recall, not now.
    const late = startRun(today([card(1), card(2)]));
    expect(forgotNext(late, false)).toBe('next');
    expect(ratingHint('forgot', card(1), 'next')).toBe('next recall');
    expect(rate(reveal(late), 'forgot', id(64), false).queue.map((c) => c.id)).toEqual([id(2)]);
    expect(sessionIsToday(late, new Date('2026-12-11T00:29:00Z'), 'Asia/Kolkata')).toBe(false); // 5:59 am IST: still 10 Dec
    expect(sessionIsToday(late, new Date('2026-12-11T00:31:00Z'), 'Asia/Kolkata')).toBe(true);
  });

  it('the server’s word corrects the guess: a card it will not ask again leaves the queue, and the other way round', () => {
    const r = rated([card(1), card(2)], 'forgot');
    const fixed = settle(r, id(100), false);
    expect(fixed.queue.map((c) => c.id)).toEqual([id(2)]);
    expect(settle(fixed, id(100), true).queue.map((c) => c.id)).toEqual([id(2), id(1)]);
    expect(settle(r, id(100), true)).toBe(r); // as guessed: nothing changes
    // Already on screen with its answer shown: it stays for the doctor to rate.
    const onScreen = reveal(rated([card(1)], 'forgot'));
    expect(settle(onScreen, id(100), false).queue).toHaveLength(1);
  });

  it('ratings still waiting on the device take their cards out of a reopened session', () => {
    const r = applyKept(startRun(today([card(1), card(2), card(3)])), [
      { sessionId: id(99), cardId: id(2), rating: 'hard', answerId: id(70) },
      { sessionId: id(99), cardId: id(1), rating: 'forgot', answerId: id(71) },
      { sessionId: id(98), cardId: id(3), rating: 'gotIt', answerId: id(72) }, // another day's session
    ]);
    expect(r.queue.map((c) => c.id)).toEqual([id(3), id(1)]);
    expect(r.answered).toBe(2);
    expect(r.revealed).toBe(false);
  });

  it('nothing due: no session, and not "done"', () => {
    const r = startRun({ sessionId: null, date: '2026-12-11', cards: [], total: 0, answered: 0, rated: [], minutes: 0 });
    expect(isDone(r)).toBe(false);
    expect(current(r)).toBeNull();
  });
});

describe('recall words', () => {
  it('a question card shows the answer over why it is right; a note card’s back is one piece', () => {
    const q = card(1, { source: { kind: 'question', id: 'q' }, blockType: null, back: [{ text: 'C. ', bold: true }, { text: '3 weeks' }, { text: ' · ' }, { text: 'Lets viral illness declare itself.' }] });
    expect(splitBack(q)).toEqual({ answer: [{ text: 'C. ', bold: true }, { text: '3 weeks' }], why: [{ text: 'Lets viral illness declare itself.' }] });
    expect(splitBack(card(2))).toEqual({ answer: card(2).back, why: null });
  });

  it('the hint under each button names when the card comes back', () => {
    expect(ratingHint('forgot', card(1))).toBe('again today');
    expect(ratingHint('hard', card(1))).toBe('tomorrow');
    expect(ratingHint('gotIt', card(1))).toBe('in 3 days');
    expect(ratingHint('gotIt', card(1, { gotItInDays: 7 }))).toBe('in a week');
    expect(inDays(16)).toBe('in 16 days');
  });

  it('the chip says why the card is here: amber for a miss or a trap, quiet for the note', () => {
    expect(chipOf(card(1, { origin: 'sureWrong', source: { kind: 'question', id: 'q-1' }, blockType: null }))).toEqual({ label: 'Missed · you were sure', tone: 'miss', kind: 'Quick check' });
    expect(chipOf(card(1, { blockType: 'trap' })).tone).toBe('miss');
    expect(chipOf(card(1))).toEqual({ label: 'Pearl', tone: 'note', kind: null });
    expect(chipOf(card(1, { source: { kind: 'card', id: 'c-1' }, blockType: null })).label).toBe('From your note');
  });

  it('a card’s name for Rx: a note card’s subject, a question by its topic', () => {
    expect(cardName(card(1))).toBe('Duke criteria 1');
    expect(cardName(card(1, { blockType: 'mnemonic', front: [{ text: 'HACEK · what does it stand for?' }] }))).toBe('HACEK');
    expect(cardName(card(1, { source: { kind: 'question', id: 'q' }, blockType: null }))).toBe('Your Infective endocarditis question');
    expect(cardName(card(1, { source: { kind: 'card', id: 'c' }, blockType: null, front: [{ text: 'The four FUO categories?' }] }))).toBe('“The four FUO categories?”');
    expect(cardName(card(1, { source: { kind: 'card', id: 'c' }, blockType: null, front: [{ text: 'x'.repeat(61) }] }))).toBe('One of your Infective endocarditis cards');
  });
});

describe('recall done', () => {
  it('counts what came back the first time, what was asked again, and names the card that moved furthest', () => {
    const r = rated([card(1, { gotItInDays: 7 }), card(2), card(3)], 'gotIt', 'forgot', 'hard', 'gotIt');
    expect(isDone(r)).toBe(true);
    expect(summary(r)).toEqual({ cards: 3, remembered: 2, forgot: 1, line: '2 of 3 came back. The one you forgot was asked again at the end.', rx: 'Duke criteria 1 came back again. It moves to a week from now.' });
  });
  it('reopened mid-session (a reload, another device): the done screen counts the whole session from the server’s ratings', () => {
    const earlier = [
      { answerId: id(80), cardId: id(1), rating: 'forgot' as const },
      { answerId: id(81), cardId: id(2), rating: 'gotIt' as const },
    ];
    // Card 1 came back at the end; card 3 was still to rate.
    let r = startRun(today([card(3), card(1)], earlier));
    r = rate(reveal(r), 'hard', id(90));
    r = rate(reveal(r), 'gotIt', id(91));
    expect(isDone(r)).toBe(true);
    expect(summary(r)).toMatchObject({ cards: 3, remembered: 2, forgot: 1, line: '2 of 3 came back. The one you forgot was asked again at the end.' });
    // Opened after every card was rated: the counts are still the session's.
    expect(summary(startRun(today([], earlier)))).toMatchObject({ cards: 2, remembered: 1, forgot: 1 });
    // A rating kept on the device that the server had already recorded is counted once.
    const kept = applyKept(startRun(today([card(3)], earlier)), [{ sessionId: id(99), cardId: id(3), rating: 'gotIt', answerId: id(82) }]);
    expect(summary({ ...kept, earlier: [...earlier, { answerId: id(82), cardId: id(3), rating: 'gotIt' }] }).cards).toBe(3);
  });
  it('all remembered, nothing moved a week: no Rx line', () => {
    expect(summary(rated([card(1), card(2)], 'gotIt', 'hard'))).toMatchObject({ line: 'All 2 came back.', rx: null });
  });
});
