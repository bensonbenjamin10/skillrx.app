import type { RecallCard, RecallToday } from '@skillrx/contracts';
import { describe, expect, it, vi } from 'vitest';
import { rate, reveal, startRun } from './model';
import { angleWorthAsking, cameBack, freshTurn, hasDraft, RX_COPY, verdictTone, withinWait } from './rx';

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const card = (n: number, extra: Partial<RecallCard> = {}): RecallCard => ({
  id: id(n),
  topicSlug: 'infective-endocarditis',
  topicTitle: 'Infective endocarditis',
  origin: 'note',
  source: { kind: 'block', id: `b-${n}` },
  blockType: 'pearl',
  front: [{ text: `Pearl ${n}` }],
  back: [{ text: 'Two major criteria.' }],
  youPicked: null,
  gotItInDays: 3,
  ...extra,
});
const today = (cards: RecallCard[], rated: RecallToday['rated'] = []): RecallToday => ({ sessionId: id(99), date: '2026-12-11', cards, total: rated.length + cards.length, answered: rated.length, rated, minutes: 2 });

describe('Rx in recall, on the device', () => {
  it('a typed answer is a draft only when it has more than spaces', () => {
    expect(hasDraft(freshTurn())).toBe(false);
    expect(hasDraft({ ...freshTurn(), draft: '   ' })).toBe(false);
    expect(hasDraft({ ...freshTurn(), draft: 'colon' })).toBe(true);
  });

  it('a card came back when it was rated Forgot on this screen or before a reload', () => {
    const r = rate(reveal(startRun(today([card(1), card(2)]))), 'forgot', id(50));
    expect(cameBack(r, id(1))).toBe(true);
    expect(cameBack(r, id(2))).toBe(false);
    const reloaded = startRun(today([card(1)], [{ answerId: id(51), cardId: id(1), rating: 'forgot' }]));
    expect(cameBack(reloaded, id(1))).toBe(true);
  });

  it('a new angle is asked for a card that came back, or a confident miss, and nothing else', () => {
    const r = startRun(today([card(1), card(2, { origin: 'sureWrong' }), card(3, { origin: 'missed' })]));
    expect(angleWorthAsking(r, card(1))).toBe(false);
    expect(angleWorthAsking(r, card(2, { origin: 'sureWrong' }))).toBe(true);
    expect(angleWorthAsking(r, card(3, { origin: 'missed' }))).toBe(false);
  });

  it('right is teal; close and not yet are amber', () => {
    expect(verdictTone('right')).toBe('right');
    expect(verdictTone('close')).toBe('miss');
    expect(verdictTone('notYet')).toBe('miss');
  });

  it('the board copy: Rx suggests, the doctor decides', () => {
    expect(RX_COPY.suggests('forgot')).toBe('Rx suggests Forgot. You decide.');
    expect(RX_COPY.angleLine('p.1045')).toContain('(p.1045)');
    expect(RX_COPY.angleLine(null)).not.toContain('(');
  });

  it('Rx never holds the doctor up: slow or failed resolves to null', async () => {
    vi.useFakeTimers();
    const slow = withinWait(new Promise<string>(() => undefined), 3000);
    vi.advanceTimersByTime(3000);
    await expect(slow).resolves.toBeNull();
    vi.useRealTimers();
    await expect(withinWait(Promise.reject(new Error('down')), 3000)).resolves.toBeNull();
    await expect(withinWait(Promise.resolve('ok'), 3000)).resolves.toBe('ok');
  });
});
