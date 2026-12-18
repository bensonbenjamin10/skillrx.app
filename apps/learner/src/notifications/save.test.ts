import type { NotificationSettings } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { changed, type Form, formOf, reaches, reminderBody } from './save';

const saved = (reminder: NotificationSettings['reminder'], whatsappStopped = false): NotificationSettings => ({ reminder, comeback: true, wins: true, pausedUntil: null, whatsappStopped });
const onPhone = saved({ time: '21:00', timezone: 'Asia/Kolkata', push: true, whatsapp: false });
const form = (patch: Partial<Form> = {}): Form => ({ ...formOf(onPhone, true), ...patch });
const web = { supported: false, granted: false, device: false };
const pushOf = (...a: Parameters<typeof reminderBody>) => { const r = reminderBody(...a); return r && 'push' in r ? r.push : null; };

describe('reminderBody', () => {
  it('keeps her phone reminder when she saves from the web', () => {
    expect(reminderBody({ ...formOf(onPhone, false), wins: false }, onPhone, web, 'Asia/Kolkata')).toEqual({ time: '21:00', timezone: 'Asia/Kolkata', push: true, whatsapp: false });
  });
  it('turns push on with an address, keeps it on a yes without one, and off when she switched it off', () => {
    expect(pushOf(form(), saved(null), { supported: true, granted: true, device: true }, 'UTC')).toBe(true);
    expect(pushOf(form(), onPhone, { supported: true, granted: true, device: false }, 'UTC')).toBe(true);
    expect(pushOf(form(), saved(null), { supported: true, granted: true, device: false }, 'UTC')).toBe(false);
    expect(pushOf(form({ pushOn: false }), onPhone, { supported: true, granted: false, device: false }, 'UTC')).toBe(false);
    expect(pushOf(form(), onPhone, { supported: true, granted: false, device: false }, 'UTC')).toBe(false);
  });
  it('switches a saved reminder off, and sends nothing when there was none', () => {
    expect(reminderBody(form({ on: false }), onPhone, web, 'UTC')).toEqual({ off: true });
    expect(reminderBody(form({ on: false }), saved(null), web, 'UTC')).toBeUndefined();
  });
});

describe('reaches', () => {
  it('knows when no channel is left', () => {
    expect(reaches(form({ pushOn: false, whatsapp: false }), onPhone, true, false)).toBe(false);
    expect(reaches(form(), onPhone, true, true)).toBe(false);
    expect(reaches(form({ whatsapp: true }), saved(onPhone.reminder, true), true, true)).toBe(false);
    expect(reaches(form({ whatsapp: false }), onPhone, false, false)).toBe(true);
    expect(reaches(form({ whatsapp: false }), saved({ ...onPhone.reminder!, push: false }), false, false)).toBe(false);
  });
});

describe('changed', () => {
  it('sees an edit, and ignores channel details while the reminder is off', () => {
    const base = form();
    expect(changed(base, base)).toBe(false);
    expect(changed(form({ wins: false }), base)).toBe(true);
    expect(changed(form({ time: '06:30' }), base)).toBe(true);
    expect(changed({ ...base, on: false, time: '06:30' }, { ...base, on: false })).toBe(false);
  });
});
