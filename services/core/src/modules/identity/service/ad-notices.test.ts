import { AD_NOTICE_VERSION } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { noticeEvents, noticeHash } from './ad-notices';

describe('the ad measurement notice, as the proof names it', () => {
  // Pinned on purpose. If this fails, the approved words of a version were edited: give the new words a new version
  // in contracts' AD_NOTICES instead (rows already written name the old hash).
  it('the words of 2026-12-14 hash to what the history already holds', () => {
    expect(noticeHash('2026-12-14', 'signIn')).toBe('5f5b72877f8af478d174ef70ddc59845c5a5734744f002be5e3e7a44b1d4dc87');
    expect(noticeHash('2026-12-14', 'me')).toBe('571a87e195034fd04120fffad890bac918b949188ebb0101c9190447360cbdbd');
  });

  it('the version the app shows is held; another is not, and names no events', () => {
    expect(noticeHash(AD_NOTICE_VERSION, 'signIn')).not.toBeNull();
    expect(noticeHash('2020-01-01', 'signIn')).toBeNull();
    expect(noticeHash('constructor', 'me')).toBeNull();
    expect(noticeEvents(AD_NOTICE_VERSION)).toEqual(['sign_up', 'first_note', 'payment', 'refund']);
    expect(noticeEvents('2020-01-01')).toEqual([]);
    expect(noticeEvents(null)).toEqual([]);
  });
});
