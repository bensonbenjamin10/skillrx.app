import { ApiCallError } from '@skillrx/api-client';
import { describe, expect, it } from 'vitest';
import { askFailed } from './failed';

const err = (code: ConstructorParameters<typeof ApiCallError>[0]) => new ApiCallError(code, 'x', 429, null);

describe('why a question got no answer', () => {
  it('keeps the question when nothing was heard', () => expect(askFailed(err('NETWORK'), 'rx')).toContain('still here'));
  it('offers a reviewing doctor when Rx is used up for the day', () => expect(askFailed(err('RX_DAILY_LIMIT'), 'rx')).toContain('reviewing doctor'));
  it('says why another question cannot be sent', () => {
    expect(askFailed(err('RATE_LIMITED'), 'doctor')).toContain('5 questions waiting');
    expect(askFailed(err('RATE_LIMITED'), 'rx')).toContain('Wait a moment');
  });
  it('has words for anything else', () => expect(askFailed(new Error('?'), 'doctor')).toBe('Your question was not sent. Try again.'));
});
