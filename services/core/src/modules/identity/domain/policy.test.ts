import { describe, expect, it } from 'vitest';
import { SEND_LIMITS, sendRefusal } from './policy';

describe('sendRefusal', () => {
  it('allows under every limit and refuses at each one', () => {
    expect(sendRefusal({ phone10Min: 0, phoneDay: 0, ipHour: 0 })).toBeNull();
    expect(sendRefusal({ phone10Min: SEND_LIMITS.perPhone10Min, phoneDay: 3, ipHour: 3 })).toMatch(/10 minutes/);
    expect(sendRefusal({ phone10Min: 0, phoneDay: SEND_LIMITS.perPhoneDay, ipHour: 0 })).toMatch(/tomorrow/);
    expect(sendRefusal({ phone10Min: 0, phoneDay: 0, ipHour: SEND_LIMITS.perIpHour })).toMatch(/network/);
  });
});
