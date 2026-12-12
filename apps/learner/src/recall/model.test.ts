import type { RecallCard, RecallToday } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { applyKept, splitBack, cardName, chipOf, current, forgotNext, inDays, isDone, progress, rate, ratedCards, ratingHint, ratingVariant, reveal, sessionIsToday, setAside, settle, startRun, summary, takeBack, unrecorded } from './model';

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
    expect(progress(r)).toEqual({ at: 1, of: 3, fraction: 0, back: 0, later: 0 });
    expect(rate(r, 'gotIt', id(50))).toBe(r); // no rating before the answer is shown
    r = rate(reveal(r), 'gotIt', id(50));
    expect(current(r)?.id).toBe(id(2));
    expect(r.revealed).toBe(false);
    expect(progress(r)).toEqual({ at: 2, of: 3, fraction: 1 / 3, back: 0, later: 0 });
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

  it('the bar counts RATED cards: 33% while card 3 of 6 is on screen (revision 2, fix 2)', () => {
    const r = rated([card(1), card(2), card(3), card(4), card(5), card(6)], 'gotIt', 'hard');
    expect(progress(r)).toMatchObject({ at: 3, of: 6, fraction: 2 / 6 });
    expect(Math.round(progress(r).fraction * 100)).toBe(33);
  });

  it('a forgotten card coming back grows the count out loud: "7 of 7 · 1 came back" (fix 3)', () => {
    const six = [1, 2, 3, 4, 5, 6].map((n) => card(n));
    // Forgotten: the total grows at once, and says the card is coming again at the end.
    expect(progress(rated(six, 'forgot'))).toMatchObject({ at: 2, of: 7, back: 0, later: 1 });
    const r = rated(six, 'forgot', 'gotIt', 'gotIt', 'gotIt', 'gotIt', 'gotIt');
    expect(current(r)?.id).toBe(id(1));
    expect(progress(r)).toMatchObject({ at: 7, of: 7, back: 1 });
    // Reopened from the server's ratings, the same.
    const reopened = startRun(today([card(1)], [{ answerId: id(80), cardId: id(1), rating: 'forgot' }, ...[2, 3, 4, 5, 6].map((n) => ({ answerId: id(80 + n), cardId: id(n), rating: 'gotIt' as const }))]));
    expect(progress(reopened)).toMatchObject({ at: 7, of: 7, back: 1 });
  });

  it('a card set aside leaves the queue and every count; undo puts it back first (fix 5)', () => {
    let r = rated([card(1), card(2), card(3)], 'forgot'); // card 1 comes back at the end
    r = reveal(r); // card 2 on screen, answer shown
    const aside = setAside(r, id(2));
    expect(aside.queue.map((c) => c.id)).toEqual([id(3), id(1)]);
    expect(aside.revealed).toBe(false);
    expect(progress(aside)).toMatchObject({ at: 2, of: 3, back: 0, later: 1 });
    const gone = setAside(aside, id(1)); // rated once already: its rating leaves the counts too
    expect(gone.queue.map((c) => c.id)).toEqual([id(3)]);
    expect(progress(gone)).toMatchObject({ at: 1, of: 1, back: 0, later: 0 });
    expect(setAside(gone, id(1))).toBe(gone);
    const back = takeBack(gone, id(1));
    expect(back.queue.map((c) => c.id)).toEqual([id(1), id(3)]);
    expect(progress(back)).toMatchObject({ at: 2, of: 3, back: 1, later: 0 });
    // Everything set aside: done, and the done screen counts nothing set aside.
    const done = setAside(setAside(back, id(1)), id(3));
    expect(isDone(done)).toBe(true);
    expect(summary(done)).toMatchObject({ cards: 0 });
  });

  it('"N rated" counts the cards rated, a card asked again once, a card set aside not at all (review L4)', () => {
    const r = rated([card(1), card(2), card(3)], 'forgot', 'gotIt', 'gotIt', 'gotIt'); // card 1 asked twice
    expect([r.given.length, ratedCards(r)]).toEqual([4, 3]);
    expect(ratedCards(setAside(r, id(2)))).toBe(2);
  });

  it('a queued rating refused because its card was set aside meanwhile leaves the counts; taken back, the card is unrated (review L6)', () => {
    const r = rated([card(1), card(2)], 'gotIt'); // card 1 rated, its rating still queued during an outage
    const answerId = r.given[0]!.answerId;
    const aside = setAside(r, id(1)); // the doctor sets card 1 aside before the rating reaches the server
    const fixed = unrecorded(aside, answerId); // 409 CARD_HELD_BACK: never recorded
    expect([fixed.given.length, fixed.answered]).toEqual([0, 0]);
    expect(ratedCards(takeBack(fixed, id(1)))).toBe(0);
    // A refusal of a card still in the session is not this case: nothing changes.
    expect(unrecorded(r, answerId)).toBe(r);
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
    expect(ratingHint('forgot', card(1))).toBe('today');
    expect(ratingHint('hard', card(1))).toBe('tomorrow');
    expect(ratingHint('gotIt', card(1))).toBe('3 days');
    expect(ratingHint('gotIt', card(1, { gotItInDays: 7 }))).toBe('a week');
    expect(inDays(16)).toBe('in 16 days');
  });

  it('only Rx’s suggestion is a filled button; a shown answer on a missed card fills none (A3-06)', () => {
    expect(chipOf(card(1, { origin: 'missed', source: { kind: 'question', id: 'q' }, blockType: null })).label).toBe('Missed · a guess');
    const all = (s: 'forgot' | 'hard' | 'gotIt' | null) => (['forgot', 'hard', 'gotIt'] as const).map((r) => ratingVariant(r, s));
    expect(all(null)).toEqual(['secondary', 'secondary', 'secondary']);
    expect(all('hard')).toEqual(['secondary', 'primary', 'secondary']);
    expect(all('gotIt')).toEqual(['secondary', 'secondary', 'primary']);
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
    // A quick check or a written card by its topic, never "Your … question" (review of revision 2, L8).
    expect(cardName(card(1, { source: { kind: 'question', id: 'q' }, blockType: null, back: [{ text: 'C. ', bold: true }, { text: '3 weeks' }] }))).toBe('Infective endocarditis');
    expect(cardName(card(1, { source: { kind: 'card', id: 'c' }, blockType: null, front: [{ text: 'The four FUO categories?' }] }))).toBe('Infective endocarditis');
  });
});

describe('recall done', () => {
  it('first try, second try, and what a second try means: back tomorrow after Hard (fix 4, board "Recall done" revision 2)', () => {
    const six = [card(1, { source: { kind: 'block', id: 'b-1' }, front: [{ text: 'Pearl · Colonoscopy' }] }), ...[2, 3, 4, 5, 6].map((n) => card(n))];
    const r = rated(six, 'forgot', 'gotIt', 'gotIt', 'gotIt', 'gotIt', 'gotIt', 'hard');
    expect(isDone(r)).toBe(true);
    expect(summary(r)).toEqual({ cards: 6, firstTry: 5, secondTry: 1, line: "All 6 cards remembered. Colonoscopy took a second try, so it’s back tomorrow.", rx: null });
    // Got it on the second try: from the first rung, in 3 days.
    expect(summary(rated([card(1), card(2)], 'forgot', 'gotIt', 'gotIt')).line).toBe("Both cards remembered. Duke criteria 1 took a second try, so it’s back in 3 days.");
  });
  it('a card forgotten every time did not come back; several second tries are counted', () => {
    const r = rated([card(1, { gotItInDays: 7 }), card(2), card(3)], 'gotIt', 'forgot', 'forgot', 'forgot', 'forgot', 'forgot', 'gotIt');
    expect(summary(r)).toEqual({ cards: 3, firstTry: 1, secondTry: 1, line: "2 of 3 cards remembered. Duke criteria 3 took a second try, so it’s back in 3 days. The one that didn’t is back tomorrow.", rx: 'Duke criteria 1 came back again. It moves to a week from now.' });
    expect(summary(rated([card(1), card(2)], 'forgot', 'forgot', 'hard', 'gotIt')).line).toBe("Both cards remembered. 2 took a second try, so they’re back within 3 days.");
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
    expect(summary(r)).toMatchObject({ cards: 3, firstTry: 2, secondTry: 1, line: "All 3 cards remembered. Duke criteria 1 took a second try, so it’s back in 3 days." });
    // Opened after every card was rated: the counts are still the session's (the card's name is not on the wire then).
    expect(summary(startRun(today([], [...earlier, { answerId: id(82), cardId: id(1), rating: 'hard' }])))).toMatchObject({ cards: 2, firstTry: 1, secondTry: 1, line: "Both cards remembered. One card took a second try, so it’s back tomorrow." });
    // A rating kept on the device that the server had already recorded is counted once.
    const kept = applyKept(startRun(today([card(3)], earlier)), [{ sessionId: id(99), cardId: id(3), rating: 'gotIt', answerId: id(82) }]);
    expect(summary({ ...kept, earlier: [...earlier, { answerId: id(82), cardId: id(3), rating: 'gotIt' }] }).cards).toBe(3);
  });
  it('all remembered, nothing moved a week: no Rx line', () => {
    expect(summary(rated([card(1), card(2)], 'gotIt', 'hard'))).toMatchObject({ line: 'Both cards remembered.', firstTry: 2, secondTry: 0, rx: null });
  });
});
