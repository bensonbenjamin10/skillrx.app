import { describe, expect, it } from 'vitest';
import { noticeFor } from './model';
import { afterRestore, restoreBusy, restoreLink, sheetParts } from './restore';

describe('Restore purchases (R1-160 rules 4 to 7)', () => {
  it('what the store found becomes the next phase; a found plan waits for the server', () => {
    expect(afterRestore('found', 5)).toEqual({ kind: 'pending', since: 5, via: 'restore' });
    expect(afterRestore('nothing', 5)).toEqual({ kind: 'restoreNothing' });
    expect(afterRestore('failed', 5)).toEqual({ kind: 'restoreFailed' });
    expect(afterRestore('otherAccount', 5)).toEqual({ kind: 'otherAccount' });
  });
  it('the notices per phase', () => {
    expect(noticeFor({ kind: 'pending', via: 'restore' })).toBe('restoreFound');
    expect(noticeFor({ kind: 'pending', via: 'store' })).toBe('storePending');
    expect(noticeFor({ kind: 'restoreNothing' })).toBe('restoreNothing');
    expect(noticeFor({ kind: 'restoreFailed' })).toBe('restoreFailed');
    expect(noticeFor({ kind: 'restoring' })).toBeNull();
    expect(noticeFor({ kind: 'restoreSlow' })).toBe('restoreSlow');
  });
  it('the link reads what is happening and waits while a restore or purchase runs', () => {
    expect(restoreLink({ kind: 'idle' }, 'ios')).toEqual({ label: 'Restore purchases', disabled: false });
    expect(restoreLink({ kind: 'restoring' }, 'ios')).toEqual({ label: 'Checking the App Store…', disabled: true });
    expect(restoreLink({ kind: 'restoring' }, 'android')).toEqual({ label: 'Checking Google Play…', disabled: true });
    expect(restoreLink({ kind: 'pending', via: 'restore' }, 'ios')).toEqual({ label: 'Restore purchases', disabled: true });
    expect(restoreLink({ kind: 'busy' }, 'ios').disabled).toBe(true);
    expect(restoreLink({ kind: 'restoreFailed' }, 'ios').disabled).toBe(false);
    expect(restoreBusy({ kind: 'pending', via: 'web' })).toBe(false);
  });
  it('what the action area draws: buying waits while checking, stays below nothing/failed, gives way to a found plan', () => {
    expect(sheetParts({ kind: 'idle' })).toEqual({ notice: false, button: true, buttonDisabled: false, payLines: true });
    expect(sheetParts({ kind: 'restoring' })).toEqual({ notice: false, button: true, buttonDisabled: true, payLines: true });
    expect(sheetParts({ kind: 'pending', via: 'restore' })).toEqual({ notice: true, button: false, buttonDisabled: true, payLines: false });
    expect(sheetParts({ kind: 'restoreNothing' })).toEqual({ notice: true, button: true, buttonDisabled: false, payLines: true });
    expect(sheetParts({ kind: 'restoreFailed' })).toEqual({ notice: true, button: true, buttonDisabled: false, payLines: true });
    expect(sheetParts({ kind: 'failed' }).button).toBe(false);
    // A store plan that belongs to another SkillRx account (F1): buying with another store account stays below the notice.
    expect(sheetParts({ kind: 'otherAccount' })).toEqual({ notice: true, button: true, buttonDisabled: false, payLines: true });
    expect(restoreLink({ kind: 'otherAccount' }, 'android')).toEqual({ label: 'Restore purchases', disabled: false });
    // Waited too long for the server (M2): buying and Restore work again under the notice.
    expect(sheetParts({ kind: 'restoreSlow' })).toEqual({ notice: true, button: true, buttonDisabled: false, payLines: true });
    expect(restoreLink({ kind: 'restoreSlow' }, 'ios')).toEqual({ label: 'Restore purchases', disabled: false });
  });
});
