import { describe, expect, it } from 'vitest';
import { fromLink, messageId, OPEN_EVERY_MS, openDue } from './opens';

const ID = '3f2b8c1e-9a4d-4e6f-8b7a-1c2d3e4f5a6b';

describe('opens', () => {
  it('takes only a message id', () => {
    expect(messageId(ID)).toBe(ID);
    expect(messageId(ID.toUpperCase())).toBe(ID);
    expect(messageId('today')).toBeNull();
    expect(messageId(7)).toBeNull();
    expect(messageId(undefined)).toBeNull();
  });
  it('tells an open once per ten minutes', () => {
    expect(openDue(null, 0)).toBe(true);
    expect(openDue(1000, 1000 + OPEN_EVERY_MS - 1)).toBe(false);
    expect(openDue(1000, 1000 + OPEN_EVERY_MS)).toBe(true);
  });
  it('reads the WhatsApp link’s id and gives the address without it', () => {
    expect(fromLink(`https://app.skillrx.app/today?m=${ID}`)).toEqual({ message: ID, without: '/today' });
    expect(fromLink(`https://app.skillrx.app/today?x=1&m=${ID}#top`)).toEqual({ message: ID, without: '/today?x=1#top' });
    expect(fromLink('https://app.skillrx.app/today?m=nope')).toEqual({ message: null, without: '/today' });
    expect(fromLink('https://app.skillrx.app/today')).toBeNull();
    expect(fromLink('not a url')).toBeNull();
  });
});
