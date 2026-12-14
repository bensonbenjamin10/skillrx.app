import { describe, expect, it } from 'vitest';
import { arrival, type Arrival } from './arrival';

// Find's tap on "Ask Rx about “ferritin”", walked through Search as it opens.
const at = (over: Partial<Arrival>): Arrival => ({ asked: 'ferritin', typed: 'ferritin', search: 'ready', answered: 'ferritin', rows: 6, row: 'ask', rxQuery: 'ferritin', ...over });

describe('arrival: one ask, on her tapped words, over results', () => {
  it('waits while Search opens and looks', () => {
    expect(arrival(at({ search: 'idle', answered: '', rows: 0, row: 'none', rxQuery: '' }))).toBe('wait');
    expect(arrival(at({ search: 'looking', answered: '', rows: 0, row: 'none', rxQuery: '' }))).toBe('wait');
  });
  it('waits until Rx holds the answered words', () => {
    expect(arrival(at({ rxQuery: '', row: 'none' }))).toBe('wait');
  });
  it('asks once the search answered with results and the row is offered', () => {
    expect(arrival(at({}))).toBe('ask');
  });
  it('lets the tap go when the search found nothing (no card to show it in)', () => {
    expect(arrival(at({ rows: 0 }))).toBe('drop');
  });
  it('lets it go when the search failed or is offline', () => {
    expect(arrival(at({ search: 'failed', answered: '', rows: 0 }))).toBe('drop');
    expect(arrival(at({ search: 'offline', answered: '', rows: 0 }))).toBe('drop');
  });
  it('lets it go once she types other words, or other words answered', () => {
    expect(arrival(at({ typed: 'ferritin le' }))).toBe('drop');
    expect(arrival(at({ answered: 'feritin' }))).toBe('drop');
  });
  it('asks nothing on a spent day (Search shows its line)', () => {
    expect(arrival(at({ row: 'spent' }))).toBe('drop');
  });
});
