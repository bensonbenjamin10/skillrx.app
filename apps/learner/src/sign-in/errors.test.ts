import { ApiCallError } from '@skillrx/api-client';
import { describe, expect, it } from 'vitest';
import { lockoutMessage, lockoutSeconds, signInError } from './errors';

const err = (code: ApiCallError['code'], triesLeft: number | null = null, retry: number | null = null, message = 'server says') =>
  new ApiCallError(code, message, 400, 't', [], triesLeft, retry);

describe('sign-in errors', () => {
  it('says how many tries are left, as the States board does', () => {
    expect(signInError(err('CODE_INVALID', 2))).toBe("That code didn't match. 2 tries left.");
    expect(signInError(err('CODE_INVALID', 1))).toBe("That code didn't match. 1 try left.");
    expect(signInError(err('CODE_INVALID'))).toBe("That code didn't match. Check the message and try again.");
  });
  it('knows a lockout and when it ends', () => {
    expect(lockoutSeconds(err('CODE_INVALID', 0, 480))).toBe(480);
    expect(lockoutSeconds(err('RATE_LIMITED', null, 300))).toBe(300);
    expect(lockoutSeconds(err('CODE_INVALID', 2))).toBeNull();
    // A send refused by the limits is not a code lockout: the server's message says when.
    expect(lockoutSeconds(err('RATE_LIMITED'))).toBeNull();
    expect(lockoutMessage(479)).toBe('Too many wrong codes. Try again in 7:59.');
    expect(lockoutMessage(0)).toBe('You can try a code again now.');
  });
});
