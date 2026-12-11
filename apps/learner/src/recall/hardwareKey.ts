/** The parts of a keydown this check reads (a DOM KeyboardEvent has them all). */
export interface KeyLike {
  key: string;
  isComposing?: boolean;
  target?: unknown;
}

const MODIFIERS = new Set(['Shift', 'Meta', 'Control', 'Alt', 'Unidentified']);

/** Typing into a field (recall's answer box, any input) is not reaching for recall's keys: an on-screen keyboard types there too. */
export function inTextField(target: unknown): boolean {
  if (!target || typeof target !== 'object') return false;
  const el = target as { tagName?: unknown; isContentEditable?: unknown };
  const tag = typeof el.tagName === 'string' ? el.tagName.toUpperCase() : '';
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable === true;
}

/**
 * A key that shows the doctor is on a hardware keyboard: only with a fine pointer (a mouse or trackpad, so not a
 * phone or tablet browser whose on-screen keyboard also sends keydowns), never from a text field, and never a modifier
 * alone (a shortcut being started) or an IME composing.
 */
export function isHardwareKey(e: KeyLike, finePointer: boolean): boolean {
  if (!finePointer || e.isComposing || MODIFIERS.has(e.key)) return false;
  return !inTextField(e.target);
}
