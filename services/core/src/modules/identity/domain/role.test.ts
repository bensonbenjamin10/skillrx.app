import { describe, expect, it } from 'vitest';
import { roleOf } from './role';

describe('roleOf', () => {
  it('is admin only for a listed phone, matched exactly', () => {
    const admins = ['+15555550101'];
    expect(roleOf('+15555550101', admins)).toBe('admin');
    expect(roleOf('+15555550102', admins)).toBe('doctor');
    expect(roleOf('+1555555010', admins)).toBe('doctor');
    expect(roleOf('+15555550101', [])).toBe('doctor');
  });
});
