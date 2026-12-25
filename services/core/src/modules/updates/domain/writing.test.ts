import { Slug } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { slugOf } from './writing';

const at = { publishedOn: '2026-12-16' };

describe('the address of an update the engine wrote', () => {
  it('is whole words of its title and the day, and always one the contract takes', () => {
    // The engine's first real run (25 Dec 2026) failed on a title like this one: its slug was longer than 64.
    expect(slugOf(at, 'Oseltamivir did not lower deaths in critically ill patients with influenza')).toBe('oseltamivir-did-not-lower-deaths-in-critically-ill-2026-12-16');
    const title = 'Early noradrenaline through a peripheral line lowers mortality in septic shock, says a trial of extracorporeal oxygenation';
    for (let n = 1; n <= title.length; n++) expect(Slug.safeParse(slugOf(at, title.slice(0, n))).success, title.slice(0, n)).toBe(true);
    expect(Slug.safeParse(slugOf(at, 'x'.repeat(110))).success).toBe(true);
  });
});
