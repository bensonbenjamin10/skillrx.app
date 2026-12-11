import { describe, expect, it } from 'vitest';
import { inTextField, isHardwareKey } from './hardwareKey';

describe("recall's key hints", () => {
  const body = { tagName: 'BODY' };
  it('show for a key pressed outside a field with a fine pointer', () => {
    expect(isHardwareKey({ key: '1', target: body }, true)).toBe(true);
    expect(isHardwareKey({ key: ' ' }, true)).toBe(true);
  });
  it('never on a touch device, from a text field, for a modifier alone, or while composing', () => {
    expect(isHardwareKey({ key: '1', target: body }, false)).toBe(false);
    expect(isHardwareKey({ key: 'a', target: { tagName: 'input' } }, true)).toBe(false);
    expect(isHardwareKey({ key: 'a', target: { tagName: 'TEXTAREA' } }, true)).toBe(false);
    expect(isHardwareKey({ key: 'a', target: { tagName: 'DIV', isContentEditable: true } }, true)).toBe(false);
    for (const key of ['Shift', 'Meta', 'Control', 'Alt', 'Unidentified']) expect(isHardwareKey({ key, target: body }, true)).toBe(false);
    expect(isHardwareKey({ key: 'a', isComposing: true, target: body }, true)).toBe(false);
  });
  it('knows a field from anything else', () => {
    expect(inTextField(null)).toBe(false);
    expect(inTextField({ tagName: 'SELECT' })).toBe(true);
    expect(inTextField({ tagName: 'BUTTON' })).toBe(false);
  });
});
