import { describe, expect, it } from 'vitest';
import { AD_NOTICE_VERSION, AD_NOTICES } from '@skillrx/contracts';
import { AD_SWITCH, AD_TITLE, footFor, meLede, meRowLine, NEVER_TEXT, NEVER_TITLE, NOTICE_LEDE, OFF_LINE, SHARED_TITLE, sharedItems, switchLine, termsText } from './copy';

describe('ad measurement words (spec "The words")', () => {
  it('says what each switch line shows, and what a screen reader hears without the state word', () => {
    expect(switchLine('notice', true, 'rest')).toEqual({ shown: 'On. Tap to turn it off.', spoken: 'Tap to turn it off.' });
    expect(switchLine('me', true, 'rest')).toEqual({ shown: 'On. See below for what is sent.', spoken: 'See below for what is sent.' });
    expect(switchLine('me', false, 'rest')).toEqual({ shown: OFF_LINE, spoken: 'The app sends nothing for ads.' });
    expect(switchLine('me', false, 'saved').shown).toBe('Saved. It is off from now.');
    expect(switchLine('me', true, 'saved').shown).toBe('Saved. It is on from now.');
    expect(switchLine('me', true, 'failed').shown).toBe('Could not save. Try again.');
    expect(switchLine('me', true, 'offline').shown).toBe('No connection. Try again.');
  });

  it('fits every line under a switch on one line of a 360 phone (38 characters at most)', () => {
    for (const where of ['notice', 'me'] as const)
      for (const allowed of [true, false])
        for (const line of ['rest', 'saving', 'saved', 'failed', 'offline'] as const) expect(switchLine(where, allowed, line).shown.length).toBeLessThanOrEqual(38);
  });

  it("lists only what can still happen on Me's screen; the server says whether the first note is done", () => {
    expect(meLede(true)).toContain('when you pay or get a refund.');
    expect(meLede(false)).toContain('when you finish your first note, pay or get a refund.');
  });

  it("names the ad's code only in the notice, where a sign-up can still carry it", () => {
    expect(sharedItems('notice')[1]).toContain('ad’s own code');
    expect(sharedItems('me')[1]).toBe('A code for your account.');
  });

  it("keeps Me's row to the account's value", () => {
    expect(meRowLine(true)).toBe('On. Meta and Google are told when you pay.');
    expect(meRowLine(false)).toBe(OFF_LINE);
  });
});

describe('ad measurement words are the server notice, word for word', () => {
  // The server hashes these exact lines with her choice: a changed word here needs a new notice version there first.
  const notice = AD_NOTICES[AD_NOTICE_VERSION]!;
  const foot = (where: 'notice' | 'me') => `${footFor(where)} Privacy policy.`;

  it('draws the sign-in surface in its order', () => {
    expect([termsText(true), termsText(false), AD_TITLE, NOTICE_LEDE, AD_SWITCH, SHARED_TITLE, ...sharedItems('notice'), NEVER_TITLE, NEVER_TEXT, foot('notice')]).toEqual([...notice.text.signIn]);
  });

  it("draws Me's surface in its order", () => {
    expect([AD_TITLE, meLede(false), meLede(true), AD_SWITCH, SHARED_TITLE, ...sharedItems('me'), NEVER_TITLE, NEVER_TEXT, foot('me')]).toEqual([...notice.text.me]);
  });
});
