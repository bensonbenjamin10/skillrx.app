import { describe, expect, it } from 'vitest';
import { settle } from './outcome';

describe('settle', () => {
  it('sent when any chosen channel took it', () => {
    expect(settle('NO_DEVICE', 'SENT')).toMatchObject({ status: 'sent', code: 'REMINDER_SENT' });
    expect(settle('SENT', null)).toMatchObject({ status: 'sent' });
  });
  it('skipped when no chosen channel could be tried', () => {
    expect(settle('NO_DEVICE', null)).toMatchObject({ status: 'skipped', code: 'NO_CHANNEL' });
    expect(settle(null, 'WHATSAPP_NOT_CONFIGURED')).toMatchObject({ status: 'skipped', code: 'NO_CHANNEL' });
  });
  it('failed when a channel was tried and refused, keeping each channel’s code', () => {
    expect(settle('PUSH_UNAVAILABLE', 'WHATSAPP_OPTED_OUT')).toEqual({ status: 'failed', code: 'REMINDER_FAILED', pushOutcome: 'PUSH_UNAVAILABLE', whatsappOutcome: 'WHATSAPP_OPTED_OUT' });
  });
});
